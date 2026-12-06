package com.nutriscan.dto;

import com.nutriscan.entity.AnalysisSourceType;
import com.nutriscan.entity.MealType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public record FoodRequest(
        @NotBlank(message = "Meal name is required")
        String mealName,

        @NotNull(message = "Meal type is required")
        MealType mealType,

        AnalysisSourceType sourceType,

        String imagePath,

        LocalDateTime analysisDate,

        String notes,

        @NotEmpty(message = "At least one food item is required")
        @Valid
        List<FoodItemRequest> items
) {}
