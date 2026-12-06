package com.nutriscan.dto;

public record GeminiRecognizedFood(
        String foodName,
        Double estimatedWeightGrams,
        Double confidence,
        String cookingMethod,
        boolean uncertain
) {}
