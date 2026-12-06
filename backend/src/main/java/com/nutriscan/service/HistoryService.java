package com.nutriscan.service;

import com.nutriscan.dto.FoodAnalysisResponse;
import com.nutriscan.dto.HistoryResponse;
import com.nutriscan.entity.FoodAnalysis;
import com.nutriscan.entity.MealType;
import com.nutriscan.repository.FoodAnalysisRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class HistoryService {

    private final FoodAnalysisRepository foodAnalysisRepository;
    private final FoodAnalysisService foodAnalysisService;

    public HistoryService(
            FoodAnalysisRepository foodAnalysisRepository,
            FoodAnalysisService foodAnalysisService) {
        this.foodAnalysisRepository = foodAnalysisRepository;
        this.foodAnalysisService = foodAnalysisService;
    }

    @Transactional(readOnly = true)
    public HistoryResponse getHistoryRange(
            Long userId, String rangeLabel, LocalDate startDate, LocalDate endDate, MealType mealType) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.plusDays(1).atStartOfDay().minusNanos(1);

        List<FoodAnalysis> records = mealType != null
                ? foodAnalysisRepository.findByUserIdAndMealTypeAndAnalysisDateBetweenOrderByAnalysisDateDesc(
                        userId, mealType, start, end)
                : foodAnalysisRepository.findByUserIdAndAnalysisDateBetweenOrderByAnalysisDateDesc(
                        userId, start, end);

        double cal = 0, pro = 0, carb = 0, fat = 0;
        Map<String, Double> mealTypeCalories = new LinkedHashMap<>();
        for (MealType mt : MealType.values()) {
            mealTypeCalories.put(mt.name(), 0.0);
        }

        for (FoodAnalysis record : records) {
            double c = record.getTotalCalories() != null ? record.getTotalCalories() : 0.0;
            cal += c;
            pro += record.getTotalProtein() != null ? record.getTotalProtein() : 0.0;
            carb += record.getTotalCarbs() != null ? record.getTotalCarbs() : 0.0;
            fat += record.getTotalFat() != null ? record.getTotalFat() : 0.0;

            String key = record.getMealType().name();
            mealTypeCalories.put(key, roundOne(mealTypeCalories.get(key) + c));
        }

        List<FoodAnalysisResponse> responses = records.stream()
                .map(r -> foodAnalysisService.toResponse(r, null))
                .toList();

        return new HistoryResponse(
                rangeLabel,
                startDate.toString(),
                endDate.toString(),
                records.size(),
                roundOne(cal),
                roundOne(pro),
                roundOne(carb),
                roundOne(fat),
                mealTypeCalories,
                responses
        );
    }

    private double roundOne(double val) {
        return Math.round(val * 10.0) / 10.0;
    }
}
