package com.nutriscan.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "food_items", indexes = {
        @Index(name = "idx_food_items_analysis", columnList = "analysis_id")
})
public class FoodItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "analysis_id", nullable = false)
    private FoodAnalysis analysis;

    @Column(name = "food_name", nullable = false, length = 180)
    private String foodName;

    @Column(name = "estimated_weight_grams", nullable = false)
    private Double estimatedWeightGrams;

    @Column(nullable = false)
    private Double calories;

    @Column(nullable = false)
    private Double protein;

    @Column(nullable = false)
    private Double carbs;

    @Column(nullable = false)
    private Double fat;

    @Column(name = "calories_per_100g", nullable = false)
    private Double caloriesPer100g;

    @Column(name = "protein_per_100g", nullable = false)
    private Double proteinPer100g;

    @Column(name = "carbs_per_100g", nullable = false)
    private Double carbsPer100g;

    @Column(name = "fat_per_100g", nullable = false)
    private Double fatPer100g;

    private Double confidence;

    @Column(name = "cooking_method", length = 160)
    private String cookingMethod;

    @Column(name = "nutrition_source", nullable = false, length = 120)
    private String nutritionSource;

    @Column(nullable = false)
    private boolean uncertain = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public FoodAnalysis getAnalysis() { return analysis; }
    public void setAnalysis(FoodAnalysis analysis) { this.analysis = analysis; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public Double getEstimatedWeightGrams() { return estimatedWeightGrams; }
    public void setEstimatedWeightGrams(Double estimatedWeightGrams) { this.estimatedWeightGrams = estimatedWeightGrams; }

    public Double getCalories() { return calories; }
    public void setCalories(Double calories) { this.calories = calories; }

    public Double getProtein() { return protein; }
    public void setProtein(Double protein) { this.protein = protein; }

    public Double getCarbs() { return carbs; }
    public void setCarbs(Double carbs) { this.carbs = carbs; }

    public Double getFat() { return fat; }
    public void setFat(Double fat) { this.fat = fat; }

    public Double getCaloriesPer100g() { return caloriesPer100g; }
    public void setCaloriesPer100g(Double caloriesPer100g) { this.caloriesPer100g = caloriesPer100g; }

    public Double getProteinPer100g() { return proteinPer100g; }
    public void setProteinPer100g(Double proteinPer100g) { this.proteinPer100g = proteinPer100g; }

    public Double getCarbsPer100g() { return carbsPer100g; }
    public void setCarbsPer100g(Double carbsPer100g) { this.carbsPer100g = carbsPer100g; }

    public Double getFatPer100g() { return fatPer100g; }
    public void setFatPer100g(Double fatPer100g) { this.fatPer100g = fatPer100g; }

    public Double getConfidence() { return confidence; }
    public void setConfidence(Double confidence) { this.confidence = confidence; }

    public String getCookingMethod() { return cookingMethod; }
    public void setCookingMethod(String cookingMethod) { this.cookingMethod = cookingMethod; }

    public String getNutritionSource() { return nutritionSource; }
    public void setNutritionSource(String nutritionSource) { this.nutritionSource = nutritionSource; }

    public boolean isUncertain() { return uncertain; }
    public void setUncertain(boolean uncertain) { this.uncertain = uncertain; }
}
