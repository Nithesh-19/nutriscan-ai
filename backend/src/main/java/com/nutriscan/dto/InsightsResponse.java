package com.nutriscan.dto;

import java.util.List;

public record InsightsResponse(
        int daysTracked,
        int totalMealsLogged,
        double averageDailyCalories,
        double averageDailyProtein,
        double averageDailyCarbs,
        double averageDailyFat,
        double calorieGoal,
        double proteinGoal,
        double carbsGoal,
        double fatGoal,
        double calorieGoalAdherencePercent,
        double proteinSharePercent,
        double carbsSharePercent,
        double fatSharePercent,
        double thisWeekAvgCalories,
        double lastWeekAvgCalories,
        List<DashboardResponse.DailyTrendPoint> dailySeries,
        List<WeeklyComparisonPoint> weeklyComparison
) {
    public record WeeklyComparisonPoint(
            String weekLabel,
            double avgCalories,
            double avgProtein,
            double avgCarbs,
            double avgFat,
            int totalMeals
    ) {}
}
