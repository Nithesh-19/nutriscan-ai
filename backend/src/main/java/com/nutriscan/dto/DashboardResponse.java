package com.nutriscan.dto;

import java.util.List;
import java.util.Map;

public record DashboardResponse(
        String userName,
        String date,
        double caloriesConsumed,
        double calorieGoal,
        double caloriesRemaining,
        double proteinConsumed,
        double proteinGoal,
        double carbsConsumed,
        double carbsGoal,
        double fatConsumed,
        double fatGoal,
        int mealsLoggedToday,
        Map<String, List<FoodAnalysisResponse>> mealsByType,
        List<DailyTrendPoint> weeklyTrend
) {
    public record DailyTrendPoint(
            String date,
            String label,
            double calories,
            double protein,
            double carbs,
            double fat,
            int mealCount
    ) {}
}
