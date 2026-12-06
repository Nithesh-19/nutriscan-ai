package com.nutriscan.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutriscan.dto.NutritionSearchResult;
import com.nutriscan.entity.NutritionEntry;
import com.nutriscan.repository.NutritionEntryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class NutritionService {

    private static final Logger log = LoggerFactory.getLogger(NutritionService.class);

    public record NutrientProfile(
            double caloriesPer100g,
            double proteinPer100g,
            double carbsPer100g,
            double fatPer100g,
            String source,
            boolean exactMatch
    ) {}

    public record CalculatedNutrients(
            double calories,
            double protein,
            double carbs,
            double fat
    ) {}

    private final NutritionEntryRepository nutritionEntryRepository;
    private final RestClient usdaRestClient;
    private final ObjectMapper objectMapper;
    private final String usdaApiKey;
    private final String usdaBaseUrl;

    public NutritionService(
            NutritionEntryRepository nutritionEntryRepository,
            @Qualifier("usdaRestClient") RestClient usdaRestClient,
            ObjectMapper objectMapper,
            @Value("${nutriscan.usda.api-key:}") String usdaApiKey,
            @Value("${nutriscan.usda.base-url:https://api.nal.usda.gov/fdc/v1}") String usdaBaseUrl) {
        this.nutritionEntryRepository = nutritionEntryRepository;
        this.usdaRestClient = usdaRestClient;
        this.objectMapper = objectMapper;
        this.usdaApiKey = usdaApiKey == null ? "" : usdaApiKey.trim();
        this.usdaBaseUrl = usdaBaseUrl;
    }

    public NutrientProfile lookupPer100g(String foodName) {
        if (foodName == null || foodName.isBlank()) {
            return defaultEstimate();
        }

        Optional<NutritionEntry> curatedMatch = findBestCuratedMatch(foodName);
        if (curatedMatch.isPresent()) {
            NutritionEntry entry = curatedMatch.get();
            return new NutrientProfile(
                    entry.getCaloriesPer100g(),
                    entry.getProteinPer100g(),
                    entry.getCarbsPer100g(),
                    entry.getFatPer100g(),
                    entry.getSource(),
                    true
            );
        }

        if (!usdaApiKey.isBlank()) {
            Optional<NutrientProfile> usdaMatch = queryUsdaSingle(foodName);
            if (usdaMatch.isPresent()) {
                return usdaMatch.get();
            }
        }

        return heuristicFallback(foodName);
    }

    public CalculatedNutrients calculateForWeight(
            double caloriesPer100g, double proteinPer100g, double carbsPer100g, double fatPer100g, double grams) {
        double safeGrams = Math.max(0.0, grams);
        return new CalculatedNutrients(
                roundOne((caloriesPer100g * safeGrams) / 100.0),
                roundOne((proteinPer100g * safeGrams) / 100.0),
                roundOne((carbsPer100g * safeGrams) / 100.0),
                roundOne((fatPer100g * safeGrams) / 100.0)
        );
    }

    public List<NutritionSearchResult> searchFoods(String query) {
        String trimmed = query == null ? "" : query.trim();
        List<NutritionEntry> localMatches = trimmed.isEmpty()
                ? nutritionEntryRepository.findAll().stream().limit(18).toList()
                : nutritionEntryRepository.searchByQuery(trimmed);

        List<NutritionSearchResult> results = new ArrayList<>();
        Set<String> seenNames = new HashSet<>();

        for (NutritionEntry entry : localMatches) {
            seenNames.add(entry.getName().toLowerCase());
            results.add(new NutritionSearchResult(
                    entry.getName(),
                    entry.getCategory(),
                    entry.getCuisine(),
                    entry.getCaloriesPer100g(),
                    entry.getProteinPer100g(),
                    entry.getCarbsPer100g(),
                    entry.getFatPer100g(),
                    entry.getDefaultServingGrams(),
                    entry.getSource()
            ));
        }

        if (!trimmed.isEmpty() && !usdaApiKey.isBlank() && results.size() < 12) {
            for (NutritionSearchResult usda : searchUsdaFoods(trimmed, 6)) {
                if (seenNames.add(usda.name().toLowerCase())) {
                    results.add(usda);
                }
            }
        }

        return results;
    }

    private Optional<NutritionEntry> findBestCuratedMatch(String foodName) {
        String target = normalize(foodName);
        List<NutritionEntry> allEntries = nutritionEntryRepository.findAll();

        NutritionEntry bestEntry = null;
        int bestScore = 0;

        for (NutritionEntry entry : allEntries) {
            String name = normalize(entry.getName());
            if (name.equals(target)) {
                return Optional.of(entry);
            }

            int score = 0;
            if (target.contains(name) || name.contains(target)) {
                score = Math.max(score, 80);
            }

            if (entry.getAliases() != null && !entry.getAliases().isBlank()) {
                for (String alias : entry.getAliases().split(",")) {
                    String normAlias = normalize(alias);
                    if (normAlias.equals(target)) {
                        return Optional.of(entry);
                    }
                    if (!normAlias.isEmpty() && (target.contains(normAlias) || normAlias.contains(target))) {
                        score = Math.max(score, 70);
                    }
                }
            }

            Set<String> targetTokens = new HashSet<>(Arrays.asList(target.split("\\s+")));
            Set<String> entryTokens = new HashSet<>(Arrays.asList((name + " " + normalize(entry.getAliases())).split("\\s+")));
            targetTokens.retainAll(entryTokens);
            targetTokens.removeIf(t -> t.length() < 3);
            if (!targetTokens.isEmpty()) {
                score = Math.max(score, targetTokens.size() * 35);
            }

            if (score > bestScore) {
                bestScore = score;
                bestEntry = entry;
            }
        }

        return bestScore >= 35 ? Optional.ofNullable(bestEntry) : Optional.empty();
    }

    private Optional<NutrientProfile> queryUsdaSingle(String foodName) {
        List<NutritionSearchResult> list = searchUsdaFoods(foodName, 1);
        if (list.isEmpty()) {
            return Optional.empty();
        }
        NutritionSearchResult top = list.get(0);
        return Optional.of(new NutrientProfile(
                top.caloriesPer100g(),
                top.proteinPer100g(),
                top.carbsPer100g(),
                top.fatPer100g(),
                "USDA FoodData Central",
                true
        ));
    }

    private List<NutritionSearchResult> searchUsdaFoods(String query, int pageSize) {
        try {
            String encoded = URLEncoder.encode(query, StandardCharsets.UTF_8);
            String url = String.format("%s/foods/search?api_key=%s&query=%s&pageSize=%d",
                    usdaBaseUrl, usdaApiKey, encoded, pageSize);
            String raw = usdaRestClient.get().uri(url).retrieve().body(String.class);
            if (raw == null || raw.isBlank()) {
                return List.of();
            }
            JsonNode root = objectMapper.readTree(raw);
            JsonNode foods = root.path("foods");
            if (!foods.isArray()) {
                return List.of();
            }

            List<NutritionSearchResult> results = new ArrayList<>();
            for (JsonNode food : foods) {
                String desc = food.path("description").asText("").trim();
                if (desc.isEmpty()) continue;

                double kcal = 0, protein = 0, carbs = 0, fat = 0;
                for (JsonNode n : food.path("foodNutrients")) {
                    int nutrientId = n.path("nutrientId").asInt(-1);
                    String nutrientName = n.path("nutrientName").asText("").toLowerCase();
                    String unit = n.path("unitName").asText("").toUpperCase();
                    double val = n.path("value").asDouble(0.0);

                    if ((nutrientId == 1008 || nutrientName.contains("energy")) && "KCAL".equals(unit)) {
                        kcal = val;
                    } else if (nutrientId == 1003 || nutrientName.startsWith("protein")) {
                        protein = val;
                    } else if (nutrientId == 1005 || nutrientName.startsWith("carbohydrate")) {
                        carbs = val;
                    } else if (nutrientId == 1004 || nutrientName.startsWith("total lipid")) {
                        fat = val;
                    }
                }

                if (kcal > 0 || protein > 0 || carbs > 0 || fat > 0) {
                    results.add(new NutritionSearchResult(
                            formatFoodName(desc),
                            food.path("foodCategory").asText("USDA Food"),
                            "USDA Database",
                            roundOne(kcal),
                            roundOne(protein),
                            roundOne(carbs),
                            roundOne(fat),
                            100.0,
                            "USDA FoodData Central"
                    ));
                }
            }
            return results;
        } catch (Exception ex) {
            log.warn("USDA FoodData Central lookup failed for '{}': {}", query, ex.getMessage());
            return List.of();
        }
    }

    private NutrientProfile heuristicFallback(String foodName) {
        String lower = normalize(foodName);
        if (lower.contains("salad") || lower.contains("vegetable") || lower.contains("greens")) {
            return new NutrientProfile(42, 2.2, 6.5, 0.8, "Unverified Reference Estimate", false);
        }
        if (lower.contains("fruit") || lower.contains("berry") || lower.contains("melon")) {
            return new NutrientProfile(58, 0.8, 14.2, 0.3, "Unverified Reference Estimate", false);
        }
        if (lower.contains("chicken") || lower.contains("fish") || lower.contains("meat") || lower.contains("egg")) {
            return new NutrientProfile(175, 22.0, 2.0, 8.5, "Unverified Reference Estimate", false);
        }
        if (lower.contains("curry") || lower.contains("gravy") || lower.contains("masala")) {
            return new NutrientProfile(145, 5.5, 11.0, 8.8, "Unverified Reference Estimate", false);
        }
        return defaultEstimate();
    }

    private NutrientProfile defaultEstimate() {
        return new NutrientProfile(150.0, 6.0, 18.0, 5.5, "Unverified Reference Estimate", false);
    }

    private String normalize(String s) {
        if (s == null) return "";
        return s.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").replaceAll("\\s+", " ").trim();
    }

    private String formatFoodName(String desc) {
        if (desc.length() <= 60) return desc;
        return desc.substring(0, 57) + "...";
    }

    private double roundOne(double val) {
        return Math.round(val * 10.0) / 10.0;
    }
}
