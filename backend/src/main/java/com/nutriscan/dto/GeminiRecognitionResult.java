package com.nutriscan.dto;

import java.util.List;

public record GeminiRecognitionResult(
        boolean success,
        boolean foodDetected,
        List<GeminiRecognizedFood> foods,
        String message
) {}
