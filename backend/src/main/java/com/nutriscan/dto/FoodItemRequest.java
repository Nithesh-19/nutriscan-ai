package com.nutriscan.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record FoodItemRequest(
        @NotBlank(message = "Food name is required")
        String foodName,

        @NotNull(message = "Weight in grams is required")
        @DecimalMin(value = "1.0", message = "Weight must be at least 1g")
        @DecimalMax(value = "5000.0", message = "Weight cannot exceed 5000g")
        Double estimatedWeightGrams,

        Double caloriesPer100g,
        Double proteinPer100g,
        Double carbsPer100g,
        Double fatPer100g,
        Double confidence,
        String cookingMethod,
        String nutritionSource,
        Boolean uncertain
) {}
