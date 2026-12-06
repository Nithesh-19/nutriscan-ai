package com.nutriscan.dto;

import com.nutriscan.entity.AnalysisSourceType;
import com.nutriscan.entity.MealType;

import java.time.LocalDateTime;
import java.util.List;

public record FoodAnalysisResponse(
        Long id,
        boolean success,
        boolean foodDetected,
        String message,
        String disclaimer,
        String mealName,
        MealType mealType,
        AnalysisSourceType sourceType,
        String imagePath,
        LocalDateTime analysisDate,
        String notes,
        Double totalCalories,
        Double totalProtein,
        Double totalCarbs,
        Double totalFat,
        List<FoodItemResponse> foods
) {}
