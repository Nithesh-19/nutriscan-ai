package com.nutriscan.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "food_analyses", indexes = {
        @Index(name = "idx_food_analyses_user_date", columnList = "user_id, analysis_date")
})
public class FoodAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "meal_name", nullable = false, length = 180)
    private String mealName;

    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false, length = 20)
    private MealType mealType = MealType.LUNCH;

    @Enumerated(EnumType.STRING)
    @Column(name = "source_type", nullable = false, length = 20)
    private AnalysisSourceType sourceType = AnalysisSourceType.AI_SCAN;

    @Column(name = "image_path", length = 500)
    private String imagePath;

    @Column(name = "analysis_date", nullable = false)
    private LocalDateTime analysisDate;

    @Column(length = 500)
    private String notes;

    @Column(name = "total_calories", nullable = false)
    private Double totalCalories = 0.0;

    @Column(name = "total_protein", nullable = false)
    private Double totalProtein = 0.0;

    @Column(name = "total_carbs", nullable = false)
    private Double totalCarbs = 0.0;

    @Column(name = "total_fat", nullable = false)
    private Double totalFat = 0.0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "analysis", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FoodItem> items = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.analysisDate == null) {
            this.analysisDate = LocalDateTime.now();
        }
    }

    public void addItem(FoodItem item) {
        item.setAnalysis(this);
        this.items.add(item);
    }

    public void recalculateTotals() {
        double cal = 0;
        double pro = 0;
        double carb = 0;
        double fat = 0;
        for (FoodItem item : items) {
            cal += item.getCalories() != null ? item.getCalories() : 0;
            pro += item.getProtein() != null ? item.getProtein() : 0;
            carb += item.getCarbs() != null ? item.getCarbs() : 0;
            fat += item.getFat() != null ? item.getFat() : 0;
        }
        this.totalCalories = roundOneDecimal(cal);
        this.totalProtein = roundOneDecimal(pro);
        this.totalCarbs = roundOneDecimal(carb);
        this.totalFat = roundOneDecimal(fat);
    }

    private double roundOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getMealName() { return mealName; }
    public void setMealName(String mealName) { this.mealName = mealName; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public AnalysisSourceType getSourceType() { return sourceType; }
    public void setSourceType(AnalysisSourceType sourceType) { this.sourceType = sourceType; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public LocalDateTime getAnalysisDate() { return analysisDate; }
    public void setAnalysisDate(LocalDateTime analysisDate) { this.analysisDate = analysisDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Double getTotalCalories() { return totalCalories; }
    public void setTotalCalories(Double totalCalories) { this.totalCalories = totalCalories; }

    public Double getTotalProtein() { return totalProtein; }
    public void setTotalProtein(Double totalProtein) { this.totalProtein = totalProtein; }

    public Double getTotalCarbs() { return totalCarbs; }
    public void setTotalCarbs(Double totalCarbs) { this.totalCarbs = totalCarbs; }

    public Double getTotalFat() { return totalFat; }
    public void setTotalFat(Double totalFat) { this.totalFat = totalFat; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public List<FoodItem> getItems() { return items; }
    public void setItems(List<FoodItem> items) {
        this.items.clear();
        if (items != null) {
            items.forEach(this::addItem);
        }
    }
}
