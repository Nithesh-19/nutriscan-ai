package com.nutriscan.dto;

public record NutritionSearchResult(
        String name,
        String category,
        String cuisine,
        Double caloriesPer100g,
        Double proteinPer100g,
        Double carbsPer100g,
        Double fatPer100g,
        Double defaultServingGrams,
        String source
) {}
