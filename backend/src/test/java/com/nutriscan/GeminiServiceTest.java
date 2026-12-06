package com.nutriscan;

import com.nutriscan.dto.GeminiRecognitionResult;
import com.nutriscan.exception.ApiException;
import com.nutriscan.exception.GeminiIntegrationException;
import com.nutriscan.service.GeminiService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GeminiServiceTest {

    private final GeminiService geminiService = new GeminiService(
            RestClient.builder().build(),
            new ObjectMapper(),
            "",
            "gemini-3.8-flash",
            "https://generativelanguage.googleapis.com/v1beta"
    );

    @Test
    void parseValidStructuredJsonResponse() {
        String raw = """
                {
                  "candidates": [{
                    "content": {
                      "parts": [{
                        "text": "{\\"foodDetected\\": true, \\"message\\": \\"Idli and sambar detected\\", \\"foods\\": [{\\"foodName\\": \\"Idli\\", \\"estimatedWeightGrams\\": 120, \\"confidence\\": 0.94, \\"cookingMethod\\": \\"Steamed\\", \\"uncertain\\": false}, {\\"foodName\\": \\"Sambar\\", \\"estimatedWeightGrams\\": 150, \\"confidence\\": 0.58, \\"cookingMethod\\": \\"Simmered\\", \\"uncertain\\": false}]}"
                      }]
                    }
                  }]
                }
                """;

        GeminiRecognitionResult result = geminiService.parseGeminiResponse(raw);
        assertThat(result.success()).isTrue();
        assertThat(result.foodDetected()).isTrue();
        assertThat(result.foods()).hasSize(2);
        assertThat(result.foods().get(0).foodName()).isEqualTo("Idli");
        assertThat(result.foods().get(0).uncertain()).isFalse();
        // Confidence < 0.65 automatically marks uncertain
        assertThat(result.foods().get(1).uncertain()).isTrue();
    }

    @Test
    void parseNoFoodDetectedResponse() {
        String raw = """
                {
                  "candidates": [{
                    "content": {
                      "parts": [{
                        "text": "{\\"foodDetected\\": false, \\"message\\": \\"No recognizable food found in image.\\", \\"foods\\": []}"
                      }]
                    }
                  }]
                }
                """;

        GeminiRecognitionResult result = geminiService.parseGeminiResponse(raw);
        assertThat(result.success()).isTrue();
        assertThat(result.foodDetected()).isFalse();
        assertThat(result.foods()).isEmpty();
    }

    @Test
    void rejectUnsupportedMimeType() {
        MockMultipartFile file = new MockMultipartFile("image", "doc.pdf", "application/pdf", new byte[]{1, 2, 3});
        assertThatThrownBy(() -> geminiService.validateAndNormalizeMimeType(file))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Unsupported image format");
    }

    @Test
    void failExplicitlyWhenApiKeyMissing() {
        MockMultipartFile file = new MockMultipartFile("image", "meal.jpg", "image/jpeg", new byte[]{1, 2, 3});
        assertThatThrownBy(() -> geminiService.recognizeFood(file, "image/jpeg"))
                .isInstanceOf(GeminiIntegrationException.class)
                .hasMessageContaining("GEMINI_API_KEY");
    }
}
