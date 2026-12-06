package com.nutriscan.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record UpdateGoalsRequest(
        @NotNull(message = "Calorie goal is required")
        @DecimalMin(value = "800.0", message = "Calorie goal must be at least 800 kcal")
        @DecimalMax(value = "8000.0", message = "Calorie goal cannot exceed 8000 kcal")
        Double calorieGoal,

        @NotNull(message = "Protein goal is required")
        @DecimalMin(value = "20.0", message = "Protein goal must be at least 20g")
        @DecimalMax(value = "500.0", message = "Protein goal cannot exceed 500g")
        Double proteinGoal,

        @NotNull(message = "Carbohydrates goal is required")
        @DecimalMin(value = "20.0", message = "Carbs goal must be at least 20g")
        @DecimalMax(value = "900.0", message = "Carbs goal cannot exceed 900g")
        Double carbsGoal,

        @NotNull(message = "Fat goal is required")
        @DecimalMin(value = "15.0", message = "Fat goal must be at least 15g")
        @DecimalMax(value = "350.0", message = "Fat goal cannot exceed 350g")
        Double fatGoal
) {}
