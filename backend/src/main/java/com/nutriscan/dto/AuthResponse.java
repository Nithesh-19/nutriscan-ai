package com.nutriscan.dto;

public record AuthResponse(
        String token,
        String tokenType,
        UserProfileResponse user
) {}
