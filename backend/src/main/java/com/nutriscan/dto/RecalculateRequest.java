package com.nutriscan.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record RecalculateRequest(
        @NotEmpty(message = "At least one food item is required")
        @Valid
        List<FoodItemRequest> items
) {}
