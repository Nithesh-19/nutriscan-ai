package com.nutriscan.controller;

import com.nutriscan.dto.FoodAnalysisResponse;
import com.nutriscan.dto.FoodRequest;
import com.nutriscan.dto.NutritionSearchResult;
import com.nutriscan.dto.RecalculateRequest;
import com.nutriscan.entity.AnalysisSourceType;
import com.nutriscan.entity.User;
import com.nutriscan.service.FoodAnalysisService;
import com.nutriscan.service.NutritionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    private final FoodAnalysisService foodAnalysisService;
    private final NutritionService nutritionService;

    public FoodController(FoodAnalysisService foodAnalysisService, NutritionService nutritionService) {
        this.foodAnalysisService = foodAnalysisService;
        this.nutritionService = nutritionService;
    }

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FoodAnalysisResponse> analyzeFood(
            @AuthenticationPrincipal User user,
            @RequestPart("image") MultipartFile image) {
        return ResponseEntity.ok(foodAnalysisService.analyzeImage(user.getId(), image));
    }

    @PostMapping("/recalculate")
    public ResponseEntity<FoodAnalysisResponse> recalculate(@Valid @RequestBody RecalculateRequest request) {
        return ResponseEntity.ok(foodAnalysisService.recalculate(request));
    }

    @PostMapping("/save")
    public ResponseEntity<FoodAnalysisResponse> saveMeal(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody FoodRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(foodAnalysisService.saveMeal(user.getId(), request, AnalysisSourceType.AI_SCAN));
    }

    @PostMapping("/manual")
    public ResponseEntity<FoodAnalysisResponse> saveManualMeal(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody FoodRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(foodAnalysisService.saveMeal(user.getId(), request, AnalysisSourceType.MANUAL));
    }

    @GetMapping("/search")
    public ResponseEntity<List<NutritionSearchResult>> searchFoods(
            @RequestParam(value = "q", defaultValue = "") String query) {
        return ResponseEntity.ok(nutritionService.searchFoods(query));
    }

    @GetMapping("/history")
    public ResponseEntity<List<FoodAnalysisResponse>> getHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(foodAnalysisService.getAllHistory(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodAnalysisResponse> getById(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(foodAnalysisService.getById(user.getId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteById(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        foodAnalysisService.deleteById(user.getId(), id);
        return ResponseEntity.ok(Map.of("message", "Meal deleted successfully."));
    }
}
