package com.nutriscan.repository;

import com.nutriscan.entity.FoodAnalysis;
import com.nutriscan.entity.MealType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface FoodAnalysisRepository extends JpaRepository<FoodAnalysis, Long> {

    @EntityGraph(attributePaths = {"items"})
    List<FoodAnalysis> findByUserIdOrderByAnalysisDateDesc(Long userId);

    @EntityGraph(attributePaths = {"items"})
    List<FoodAnalysis> findByUserIdAndAnalysisDateBetweenOrderByAnalysisDateDesc(
            Long userId, LocalDateTime start, LocalDateTime end);

    @EntityGraph(attributePaths = {"items"})
    List<FoodAnalysis> findByUserIdAndMealTypeAndAnalysisDateBetweenOrderByAnalysisDateDesc(
            Long userId, MealType mealType, LocalDateTime start, LocalDateTime end);

    @EntityGraph(attributePaths = {"items"})
    Optional<FoodAnalysis> findByIdAndUserId(Long id, Long userId);
}
