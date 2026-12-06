package com.nutriscan.dto;

import jakarta.validation.constraints.*;

public record UpdateProfileRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters")
        String name,

        @DecimalMin(value = "50.0", message = "Height must be at least 50 cm")
        @DecimalMax(value = "270.0", message = "Height cannot exceed 270 cm")
        Double heightCm,

        @DecimalMin(value = "20.0", message = "Weight must be at least 20 kg")
        @DecimalMax(value = "350.0", message = "Weight cannot exceed 350 kg")
        Double weightKg,

        @Min(value = 13, message = "Age must be at least 13")
        @Max(value = 120, message = "Age cannot exceed 120")
        Integer age,

        @NotBlank(message = "Activity level is required")
        String activityLevel,

        @NotBlank(message = "Diet preference is required")
        String dietPreference
) {}
