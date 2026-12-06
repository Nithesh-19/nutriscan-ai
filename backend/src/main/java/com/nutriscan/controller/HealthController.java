package com.nutriscan.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final boolean geminiConfigured;
    private final boolean usdaConfigured;
    private final String geminiModel;

    public HealthController(
            @Value("${nutriscan.gemini.api-key:}") String geminiKey,
            @Value("${nutriscan.usda.api-key:}") String usdaKey,
            @Value("${nutriscan.gemini.model:gemini-3.8-flash}") String geminiModel) {
        this.geminiConfigured = geminiKey != null && !geminiKey.isBlank();
        this.usdaConfigured = usdaKey != null && !usdaKey.isBlank();
        this.geminiModel = geminiModel;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "geminiConfigured", geminiConfigured,
                "usdaConfigured", usdaConfigured,
                "geminiModel", geminiModel
        ));
    }
}
