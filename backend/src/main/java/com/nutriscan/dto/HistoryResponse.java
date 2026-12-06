package com.nutriscan.dto;

import java.util.List;
import java.util.Map;

public record HistoryResponse(
        String range,
        String startDate,
        String endDate,
        int totalMeals,
        double totalCalories,
        double totalProtein,
        double totalCarbs,
        double totalFat,
        Map<String, Double> mealTypeCalories,
        List<FoodAnalysisResponse> analyses
) {}
