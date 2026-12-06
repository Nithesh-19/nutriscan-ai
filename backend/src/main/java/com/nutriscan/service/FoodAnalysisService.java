package com.nutriscan.service;

import com.nutriscan.dto.*;
import com.nutriscan.entity.*;
import com.nutriscan.exception.ResourceNotFoundException;
import com.nutriscan.repository.FoodAnalysisRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class FoodAnalysisService {

    public static final String NUTRITION_DISCLAIMER =
            "Portion weights and nutritional values are AI-assisted estimates based on visual cues and standard food composition tables.";

    private final GeminiService geminiService;
    private final NutritionService nutritionService;
    private final ImageStorageService imageStorageService;
    private final FoodAnalysisRepository foodAnalysisRepository;
    private final UserService userService;

    public FoodAnalysisService(
            GeminiService geminiService,
            NutritionService nutritionService,
            ImageStorageService imageStorageService,
            FoodAnalysisRepository foodAnalysisRepository,
            UserService userService) {
        this.geminiService = geminiService;
        this.nutritionService = nutritionService;
        this.imageStorageService = imageStorageService;
        this.foodAnalysisRepository = foodAnalysisRepository;
        this.userService = userService;
    }

    public FoodAnalysisResponse analyzeImage(Long userId, MultipartFile file) {
        String normalizedMime = geminiService.validateAndNormalizeMimeType(file);
        GeminiRecognitionResult recognition = geminiService.recognizeFood(file, normalizedMime);

        if (!recognition.foodDetected() || recognition.foods().isEmpty()) {
            return new FoodAnalysisResponse(
                    null,
                    true,
                    false,
                    recognition.message(),
                    NUTRITION_DISCLAIMER,
                    "Unrecognized Meal",
                    inferMealType(LocalDateTime.now()),
                    AnalysisSourceType.AI_SCAN,
                    null,
                    LocalDateTime.now(),
                    null,
                    0.0, 0.0, 0.0, 0.0,
                    List.of()
            );
        }

        String storedImagePath = imageStorageService.storeMealImage(userId, file, normalizedMime);

        List<FoodItemResponse> itemResponses = new ArrayList<>();
        double totalCal = 0, totalPro = 0, totalCarb = 0, totalFat = 0;

        for (GeminiRecognizedFood detected : recognition.foods()) {
            NutritionService.NutrientProfile profile = nutritionService.lookupPer100g(detected.foodName());
            double weight = detected.estimatedWeightGrams() != null ? detected.estimatedWeightGrams() : 150.0;
            NutritionService.CalculatedNutrients calc = nutritionService.calculateForWeight(
                    profile.caloriesPer100g(),
                    profile.proteinPer100g(),
                    profile.carbsPer100g(),
                    profile.fatPer100g(),
                    weight
            );

            boolean uncertain = detected.uncertain() || !profile.exactMatch();
            itemResponses.add(new FoodItemResponse(
                    null,
                    detected.foodName(),
                    roundOne(weight),
                    calc.calories(),
                    calc.protein(),
                    calc.carbs(),
                    calc.fat(),
                    profile.caloriesPer100g(),
                    profile.proteinPer100g(),
                    profile.carbsPer100g(),
                    profile.fatPer100g(),
                    detected.confidence(),
                    detected.cookingMethod(),
                    profile.source(),
                    uncertain
            ));

            totalCal += calc.calories();
            totalPro += calc.protein();
            totalCarb += calc.carbs();
            totalFat += calc.fat();
        }

        String suggestedName = buildSuggestedMealName(itemResponses);

        return new FoodAnalysisResponse(
                null,
                true,
                true,
                recognition.message(),
                NUTRITION_DISCLAIMER,
                suggestedName,
                inferMealType(LocalDateTime.now()),
                AnalysisSourceType.AI_SCAN,
                storedImagePath,
                LocalDateTime.now(),
                null,
                roundOne(totalCal),
                roundOne(totalPro),
                roundOne(totalCarb),
                roundOne(totalFat),
                itemResponses
        );
    }

    public FoodAnalysisResponse recalculate(RecalculateRequest request) {
        List<FoodItemResponse> items = new ArrayList<>();
        double totalCal = 0, totalPro = 0, totalCarb = 0, totalFat = 0;

        for (FoodItemRequest req : request.items()) {
            ResolvedItem resolved = resolveItem(req);
            items.add(resolved.toResponse());
            totalCal += resolved.calories();
            totalPro += resolved.protein();
            totalCarb += resolved.carbs();
            totalFat += resolved.fat();
        }

        return new FoodAnalysisResponse(
                null,
                true,
                !items.isEmpty(),
                "Nutrition totals recalculated.",
                NUTRITION_DISCLAIMER,
                buildSuggestedMealName(items),
                inferMealType(LocalDateTime.now()),
                AnalysisSourceType.AI_SCAN,
                null,
                LocalDateTime.now(),
                null,
                roundOne(totalCal),
                roundOne(totalPro),
                roundOne(totalCarb),
                roundOne(totalFat),
                items
        );
    }

    @Transactional
    public FoodAnalysisResponse saveMeal(Long userId, FoodRequest request, AnalysisSourceType defaultSource) {
        User user = userService.getRequiredUser(userId);
        FoodAnalysis analysis = new FoodAnalysis();
        analysis.setUser(user);
        analysis.setMealName(request.mealName().trim());
        analysis.setMealType(request.mealType());
        analysis.setSourceType(request.sourceType() != null ? request.sourceType() : defaultSource);
        analysis.setImagePath(request.imagePath());
        analysis.setAnalysisDate(request.analysisDate() != null ? request.analysisDate() : LocalDateTime.now());
        analysis.setNotes(request.notes() != null ? request.notes().trim() : null);

        for (FoodItemRequest itemReq : request.items()) {
            ResolvedItem resolved = resolveItem(itemReq);
            FoodItem entity = new FoodItem();
            entity.setFoodName(resolved.foodName());
            entity.setEstimatedWeightGrams(resolved.weightGrams());
            entity.setCalories(resolved.calories());
            entity.setProtein(resolved.protein());
            entity.setCarbs(resolved.carbs());
            entity.setFat(resolved.fat());
            entity.setCaloriesPer100g(resolved.caloriesPer100g());
            entity.setProteinPer100g(resolved.proteinPer100g());
            entity.setCarbsPer100g(resolved.carbsPer100g());
            entity.setFatPer100g(resolved.fatPer100g());
            entity.setConfidence(resolved.confidence());
            entity.setCookingMethod(resolved.cookingMethod());
            entity.setNutritionSource(resolved.nutritionSource());
            entity.setUncertain(resolved.uncertain());
            analysis.addItem(entity);
        }

        analysis.recalculateTotals();
        FoodAnalysis saved = foodAnalysisRepository.save(analysis);
        return toResponse(saved, "Meal saved to your nutrition log.");
    }

    @Transactional(readOnly = true)
    public List<FoodAnalysisResponse> getAllHistory(Long userId) {
        return foodAnalysisRepository.findByUserIdOrderByAnalysisDateDesc(userId)
                .stream()
                .map(a -> toResponse(a, null))
                .toList();
    }

    @Transactional(readOnly = true)
    public FoodAnalysisResponse getById(Long userId, Long analysisId) {
        FoodAnalysis analysis = foodAnalysisRepository.findByIdAndUserId(analysisId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal record not found."));
        return toResponse(analysis, null);
    }

    @Transactional
    public void deleteById(Long userId, Long analysisId) {
        FoodAnalysis analysis = foodAnalysisRepository.findByIdAndUserId(analysisId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal record not found."));
        foodAnalysisRepository.delete(analysis);
    }

    public FoodAnalysisResponse toResponse(FoodAnalysis entity, String message) {
        List<FoodItemResponse> itemDtos = entity.getItems().stream()
                .map(i -> new FoodItemResponse(
                        i.getId(),
                        i.getFoodName(),
                        i.getEstimatedWeightGrams(),
                        i.getCalories(),
                        i.getProtein(),
                        i.getCarbs(),
                        i.getFat(),
                        i.getCaloriesPer100g(),
                        i.getProteinPer100g(),
                        i.getCarbsPer100g(),
                        i.getFatPer100g(),
                        i.getConfidence(),
                        i.getCookingMethod(),
                        i.getNutritionSource(),
                        i.isUncertain()
                ))
                .toList();

        return new FoodAnalysisResponse(
                entity.getId(),
                true,
                true,
                message,
                NUTRITION_DISCLAIMER,
                entity.getMealName(),
                entity.getMealType(),
                entity.getSourceType(),
                entity.getImagePath(),
                entity.getAnalysisDate(),
                entity.getNotes(),
                entity.getTotalCalories(),
                entity.getTotalProtein(),
                entity.getTotalCarbs(),
                entity.getTotalFat(),
                itemDtos
        );
    }

    private ResolvedItem resolveItem(FoodItemRequest req) {
        boolean hasExplicitPer100g = req.caloriesPer100g() != null
                && req.proteinPer100g() != null
                && req.carbsPer100g() != null
                && req.fatPer100g() != null;

        double cal100, pro100, carb100, fat100;
        String source;
        boolean uncertain = Boolean.TRUE.equals(req.uncertain());

        if (hasExplicitPer100g) {
            cal100 = req.caloriesPer100g();
            pro100 = req.proteinPer100g();
            carb100 = req.carbsPer100g();
            fat100 = req.fatPer100g();
            source = (req.nutritionSource() != null && !req.nutritionSource().isBlank())
                    ? req.nutritionSource()
                    : "User Specified";
        } else {
            NutritionService.NutrientProfile profile = nutritionService.lookupPer100g(req.foodName());
            cal100 = profile.caloriesPer100g();
            pro100 = profile.proteinPer100g();
            carb100 = profile.carbsPer100g();
            fat100 = profile.fatPer100g();
            source = profile.source();
            uncertain = uncertain || !profile.exactMatch();
        }

        double weight = roundOne(req.estimatedWeightGrams());
        NutritionService.CalculatedNutrients calc = nutritionService.calculateForWeight(
                cal100, pro100, carb100, fat100, weight);

        return new ResolvedItem(
                req.foodName().trim(),
                weight,
                calc.calories(),
                calc.protein(),
                calc.carbs(),
                calc.fat(),
                roundOne(cal100),
                roundOne(pro100),
                roundOne(carb100),
                roundOne(fat100),
                req.confidence() != null ? req.confidence() : 1.0,
                req.cookingMethod(),
                source,
                uncertain
        );
    }

    private String buildSuggestedMealName(List<FoodItemResponse> items) {
        if (items.isEmpty()) return "Logged Meal";
        if (items.size() == 1) return items.get(0).foodName();
        if (items.size() == 2) return items.get(0).foodName() + " & " + items.get(1).foodName();
        return items.get(0).foodName() + ", " + items.get(1).foodName() + " +" + (items.size() - 2);
    }

    private MealType inferMealType(LocalDateTime time) {
        int hour = time.getHour();
        if (hour >= 5 && hour < 11) return MealType.BREAKFAST;
        if (hour >= 11 && hour < 16) return MealType.LUNCH;
        if (hour >= 16 && hour < 19) return MealType.SNACK;
        return MealType.DINNER;
    }

    private double roundOne(double val) {
        return Math.round(val * 10.0) / 10.0;
    }

    private record ResolvedItem(
            String foodName,
            double weightGrams,
            double calories,
            double protein,
            double carbs,
            double fat,
            double caloriesPer100g,
            double proteinPer100g,
            double carbsPer100g,
            double fatPer100g,
            double confidence,
            String cookingMethod,
            String nutritionSource,
            boolean uncertain
    ) {
        FoodItemResponse toResponse() {
            return new FoodItemResponse(
                    null, foodName, weightGrams, calories, protein, carbs, fat,
                    caloriesPer100g, proteinPer100g, carbsPer100g, fatPer100g,
                    confidence, cookingMethod, nutritionSource, uncertain
            );
        }
    }
}
