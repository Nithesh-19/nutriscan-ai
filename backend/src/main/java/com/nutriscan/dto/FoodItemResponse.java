package com.nutriscan.dto;

public record FoodItemResponse(
        Long id,
        String foodName,
        Double estimatedWeightGrams,
        Double calories,
        Double protein,
        Double carbs,
        Double fat,
        Double caloriesPer100g,
        Double proteinPer100g,
        Double carbsPer100g,
        Double fatPer100g,
        Double confidence,
        String cookingMethod,
        String nutritionSource,
        boolean uncertain
) {}
