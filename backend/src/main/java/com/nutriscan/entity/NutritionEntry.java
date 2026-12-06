package com.nutriscan.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "nutrition_entries", indexes = {
        @Index(name = "idx_nutrition_entries_name", columnList = "name")
})
public class NutritionEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 500)
    private String aliases;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(nullable = false, length = 80)
    private String cuisine;

    @Column(name = "calories_per_100g", nullable = false)
    private Double caloriesPer100g;

    @Column(name = "protein_per_100g", nullable = false)
    private Double proteinPer100g;

    @Column(name = "carbs_per_100g", nullable = false)
    private Double carbsPer100g;

    @Column(name = "fat_per_100g", nullable = false)
    private Double fatPer100g;

    @Column(name = "default_serving_grams", nullable = false)
    private Double defaultServingGrams = 150.0;

    @Column(nullable = false, length = 120)
    private String source;

    public NutritionEntry() {}

    public NutritionEntry(String name, String aliases, String category, String cuisine,
                          double caloriesPer100g, double proteinPer100g, double carbsPer100g, double fatPer100g,
                          double defaultServingGrams, String source) {
        this.name = name;
        this.aliases = aliases;
        this.category = category;
        this.cuisine = cuisine;
        this.caloriesPer100g = caloriesPer100g;
        this.proteinPer100g = proteinPer100g;
        this.carbsPer100g = carbsPer100g;
        this.fatPer100g = fatPer100g;
        this.defaultServingGrams = defaultServingGrams;
        this.source = source;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAliases() { return aliases; }
    public void setAliases(String aliases) { this.aliases = aliases; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getCuisine() { return cuisine; }
    public void setCuisine(String cuisine) { this.cuisine = cuisine; }

    public Double getCaloriesPer100g() { return caloriesPer100g; }
    public void setCaloriesPer100g(Double caloriesPer100g) { this.caloriesPer100g = caloriesPer100g; }

    public Double getProteinPer100g() { return proteinPer100g; }
    public void setProteinPer100g(Double proteinPer100g) { this.proteinPer100g = proteinPer100g; }

    public Double getCarbsPer100g() { return carbsPer100g; }
    public void setCarbsPer100g(Double carbsPer100g) { this.carbsPer100g = carbsPer100g; }

    public Double getFatPer100g() { return fatPer100g; }
    public void setFatPer100g(Double fatPer100g) { this.fatPer100g = fatPer100g; }

    public Double getDefaultServingGrams() { return defaultServingGrams; }
    public void setDefaultServingGrams(Double defaultServingGrams) { this.defaultServingGrams = defaultServingGrams; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
}
