package com.nutriscan.dto;

public record UserProfileResponse(
        Long id,
        String name,
        String email,
        Double heightCm,
        Double weightKg,
        Integer age,
        String activityLevel,
        String dietPreference,
        Double calorieGoal,
        Double proteinGoal,
        Double carbsGoal,
        Double fatGoal
) {}
