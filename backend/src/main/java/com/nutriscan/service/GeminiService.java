package com.nutriscan.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutriscan.dto.GeminiRecognitionResult;
import com.nutriscan.dto.GeminiRecognizedFood;
import com.nutriscan.exception.ApiException;
import com.nutriscan.exception.GeminiIntegrationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.SocketTimeoutException;
import java.util.*;

@Service
public class GeminiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiService.class);
    private static final long MAX_IMAGE_BYTES = 10L * 1024L * 1024L;
    private static final Set<String> SUPPORTED_MIME_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp"
    );

    private static final String FOOD_RECOGNITION_PROMPT = """
            You are a clinical nutrition vision assistant for NutriScan AI.
            Examine the uploaded image carefully and identify all visible food and beverage items.
            Return ONLY valid JSON matching this exact schema:
            {
              "foodDetected": true,
              "message": "Concise summary of what is visible on the plate",
              "foods": [
                {
                  "foodName": "Common descriptive name of the food item (e.g. Chicken Biryani, Idli, Sambar, Chapati, Boiled Egg)",
                  "estimatedWeightGrams": 180,
                  "confidence": 0.90,
                  "cookingMethod": "Steamed, grilled, pan-cooked with oil, etc.",
                  "uncertain": false
                }
              ]
            }
            Rules:
            1. If the image does NOT contain recognizable food or drinks (e.g., an empty table, document, person, landscape, blurry unrecognizable object), set "foodDetected" to false, "foods" to [], and explain clearly in "message".
            2. If some food items are clearly recognizable while others (such as hidden fillings, mixed sauces, or partially occluded items) are ambiguous, include all detected items and set "uncertain": true with a lower confidence (< 0.65) on the ambiguous ones.
            3. Estimate portion weights realistically in grams based on visual plate/bowl proportions.
            4. Never invent food items that are not visible in the image.
            """;

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;
    private final String baseUrl;

    public GeminiService(
            @Qualifier("geminiRestClient") RestClient restClient,
            ObjectMapper objectMapper,
            @Value("${nutriscan.gemini.api-key:}") String apiKey,
            @Value("${nutriscan.gemini.model:gemini-3.8-flash}") String model,
            @Value("${nutriscan.gemini.base-url:https://generativelanguage.googleapis.com/v1beta}") String baseUrl) {
        this.restClient = restClient;
        this.objectMapper = objectMapper;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = (model == null || model.isBlank()) ? "gemini-3.8-flash" : model.trim();
        this.baseUrl = baseUrl;
    }

    public String validateAndNormalizeMimeType(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "EMPTY_IMAGE",
                    "Please upload a meal photograph before running analysis.");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE",
                    "Image file size must be 10 MB or smaller.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !SUPPORTED_MIME_TYPES.contains(contentType.toLowerCase())) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_IMAGE_TYPE",
                    "Unsupported image format. Please upload a JPG, JPEG, PNG, or WebP file.");
        }
        return "image/jpg".equalsIgnoreCase(contentType) ? "image/jpeg" : contentType.toLowerCase();
    }

    public GeminiRecognitionResult recognizeFood(MultipartFile file, String normalizedMimeType) {
        if (apiKey.isBlank()) {
            throw new GeminiIntegrationException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "GEMINI_NOT_CONFIGURED",
                    "Google Gemini API key is not configured on the server. Set GEMINI_API_KEY in the backend environment, or log your meal using Manual Entry."
            );
        }

        byte[] imageBytes;
        try {
            imageBytes = file.getBytes();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "IMAGE_READ_ERROR",
                    "Unable to read the uploaded image file.", ex);
        }

        String base64Image = Base64.getEncoder().encodeToString(imageBytes);
        Map<String, Object> payload = buildRequestPayload(normalizedMimeType, base64Image);

        String rawBody = callGeminiWithFallback(payload);
        return parseGeminiResponse(rawBody);
    }

    private String callGeminiWithFallback(Map<String, Object> payload) {
        List<String> candidates = new ArrayList<>();
        candidates.add(model);
        for (String fallback : List.of("gemini-3.5-flash", "gemini-2.5-flash")) {
            if (!candidates.contains(fallback)) {
                candidates.add(fallback);
            }
        }

        for (int i = 0; i < candidates.size(); i++) {
            String targetModel = candidates.get(i);
            String url = String.format("%s/models/%s:generateContent?key=%s", baseUrl, targetModel, apiKey);
            try {
                return restClient.post()
                        .uri(url)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(payload)
                        .retrieve()
                        .body(String.class);
            } catch (HttpClientErrorException ex) {
                int statusCode = ex.getStatusCode().value();
                if (statusCode == 401 || statusCode == 403) {
                    log.error("Gemini API authentication failed (HTTP {})", statusCode);
                    throw new GeminiIntegrationException(
                            HttpStatus.BAD_GATEWAY,
                            "GEMINI_AUTH_ERROR",
                            "Gemini API rejected the configured credentials. Verify GEMINI_API_KEY and model permissions."
                    );
                }
                if (statusCode == 429) {
                    log.warn("Gemini API rate limit hit (HTTP 429)");
                    throw new GeminiIntegrationException(
                            HttpStatus.TOO_MANY_REQUESTS,
                            "GEMINI_RATE_LIMIT",
                            "Gemini API rate limit reached. Please wait a moment and retry, or use Manual Entry."
                    );
                }
                log.error("Gemini API client error HTTP {}: {}", statusCode, ex.getResponseBodyAsString());
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_REQUEST_REJECTED",
                        "Gemini API could not process this request (HTTP " + statusCode + ")."
                );
            } catch (HttpServerErrorException ex) {
                int code = ex.getStatusCode().value();
                log.warn("Gemini API server error HTTP {} on model {}", code, targetModel);
                if (code == 503 && i < candidates.size() - 1) {
                    continue;
                }
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_UPSTREAM_ERROR",
                        "Gemini service is temporarily unavailable. Please try again shortly or use Manual Entry."
                );
            } catch (ResourceAccessException ex) {
                if (ex.getCause() instanceof SocketTimeoutException) {
                    throw new GeminiIntegrationException(
                            HttpStatus.GATEWAY_TIMEOUT,
                            "GEMINI_TIMEOUT",
                            "Food analysis timed out waiting for Gemini. Please try again with a clearer image.",
                            ex
                    );
                }
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_NETWORK_ERROR",
                        "Unable to reach Google Gemini API from the server.",
                        ex
                );
            }
        }
        throw new GeminiIntegrationException(
                HttpStatus.BAD_GATEWAY,
                "GEMINI_UPSTREAM_ERROR",
                "Gemini service is temporarily unavailable. Please try again shortly or use Manual Entry."
        );
    }

    public GeminiRecognitionResult parseGeminiResponse(String rawBody) {
        if (rawBody == null || rawBody.isBlank()) {
            throw new GeminiIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "GEMINI_EMPTY_RESPONSE",
                    "Gemini returned an empty response."
            );
        }

        try {
            JsonNode root = objectMapper.readTree(rawBody);
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_NO_CANDIDATES",
                        "Gemini did not return a recognition candidate for this image."
                );
            }

            JsonNode parts = candidates.get(0).path("content").path("parts");
            if (!parts.isArray() || parts.isEmpty()) {
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_EMPTY_RESPONSE",
                        "Gemini returned a candidate without content parts."
                );
            }

            StringBuilder textBuilder = new StringBuilder();
            for (JsonNode part : parts) {
                if (part.hasNonNull("text")) {
                    textBuilder.append(part.get("text").asText());
                }
            }

            String jsonText = stripMarkdownFences(textBuilder.toString().trim());
            if (jsonText.isBlank()) {
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_EMPTY_RESPONSE",
                        "Gemini returned empty text output."
                );
            }

            JsonNode resultNode = objectMapper.readTree(jsonText);
            boolean foodDetected = resultNode.path("foodDetected").asBoolean(true);
            String message = resultNode.path("message").asText("").trim();
            JsonNode foodsNode = resultNode.path("foods");

            if (!foodsNode.isArray()) {
                throw new GeminiIntegrationException(
                        HttpStatus.BAD_GATEWAY,
                        "GEMINI_INVALID_JSON_SCHEMA",
                        "Gemini response was missing the expected 'foods' array."
                );
            }

            List<GeminiRecognizedFood> foods = new ArrayList<>();
            for (JsonNode node : foodsNode) {
                String name = node.path("foodName").asText("").trim();
                if (name.isEmpty()) {
                    continue;
                }
                double grams = node.path("estimatedWeightGrams").asDouble(150.0);
                if (grams <= 0 || grams > 5000) {
                    grams = 150.0;
                }
                double confidence = node.path("confidence").asDouble(0.75);
                confidence = Math.max(0.0, Math.min(1.0, confidence));
                String cookingMethod = node.path("cookingMethod").asText("Prepared meal").trim();
                boolean uncertain = node.path("uncertain").asBoolean(false) || confidence < 0.65;
                foods.add(new GeminiRecognizedFood(name, grams, confidence, cookingMethod, uncertain));
            }

            if (foods.isEmpty()) {
                String noFoodMessage = message.isEmpty()
                        ? "No recognizable food items were detected in this image. Try a clearer photo or add items manually."
                        : message;
                return new GeminiRecognitionResult(true, false, List.of(), noFoodMessage);
            }

            String finalMessage = message.isEmpty()
                    ? "Food items identified successfully"
                    : message;
            return new GeminiRecognitionResult(true, foodDetected, foods, finalMessage);

        } catch (GeminiIntegrationException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to parse Gemini response JSON", ex);
            throw new GeminiIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "GEMINI_INVALID_JSON",
                    "Gemini returned a malformed response that could not be parsed.",
                    ex
            );
        }
    }

    private Map<String, Object> buildRequestPayload(String mimeType, String base64Image) {
        Map<String, Object> inlineData = new LinkedHashMap<>();
        inlineData.put("mimeType", mimeType);
        inlineData.put("data", base64Image);

        Map<String, Object> textPart = Map.of("text", FOOD_RECOGNITION_PROMPT);
        Map<String, Object> imagePart = Map.of("inlineData", inlineData);

        Map<String, Object> content = Map.of("parts", List.of(textPart, imagePart));

        Map<String, Object> generationConfig = new LinkedHashMap<>();
        generationConfig.put("responseMimeType", "application/json");
        generationConfig.put("temperature", 0.2);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("contents", List.of(content));
        body.put("generationConfig", generationConfig);
        return body;
    }

    private String stripMarkdownFences(String text) {
        if (text.startsWith("```")) {
            int firstNewline = text.indexOf('\n');
            if (firstNewline != -1) {
                text = text.substring(firstNewline + 1);
            }
            if (text.endsWith("```")) {
                text = text.substring(0, text.length() - 3);
            }
        }
        return text.trim();
    }
}
