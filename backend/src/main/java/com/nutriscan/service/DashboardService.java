package com.nutriscan.service;

import com.nutriscan.dto.DashboardResponse;
import com.nutriscan.dto.FoodAnalysisResponse;
import com.nutriscan.dto.InsightsResponse;
import com.nutriscan.entity.FoodAnalysis;
import com.nutriscan.entity.MealType;
import com.nutriscan.entity.User;
import com.nutriscan.repository.FoodAnalysisRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DashboardService {

    private static final DateTimeFormatter DAY_LABEL_FMT = DateTimeFormatter.ofPattern("EEE", Locale.ENGLISH);

    private final UserService userService;
    private final FoodAnalysisRepository foodAnalysisRepository;
    private final FoodAnalysisService foodAnalysisService;

    public DashboardService(
            UserService userService,
            FoodAnalysisRepository foodAnalysisRepository,
            FoodAnalysisService foodAnalysisService) {
        this.userService = userService;
        this.foodAnalysisRepository = foodAnalysisRepository;
        this.foodAnalysisService = foodAnalysisService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getSummary(Long userId, LocalDate date) {
        User user = userService.getRequiredUser(userId);
        LocalDate targetDate = date != null ? date : LocalDate.now();
        LocalDateTime dayStart = targetDate.atStartOfDay();
        LocalDateTime dayEnd = targetDate.plusDays(1).atStartOfDay().minusNanos(1);

        List<FoodAnalysis> todaysMeals = foodAnalysisRepository
                .findByUserIdAndAnalysisDateBetweenOrderByAnalysisDateDesc(userId, dayStart, dayEnd);

        double cal = 0, pro = 0, carb = 0, fat = 0;
        Map<String, List<FoodAnalysisResponse>> mealsByType = new LinkedHashMap<>();
        for (MealType mt : MealType.values()) {
            mealsByType.put(mt.name(), new ArrayList<>());
        }

        for (FoodAnalysis meal : todaysMeals) {
            cal += safe(meal.getTotalCalories());
            pro += safe(meal.getTotalProtein());
            carb += safe(meal.getTotalCarbs());
            fat += safe(meal.getTotalFat());
            mealsByType.get(meal.getMealType().name())
                    .add(foodAnalysisService.toResponse(meal, null));
        }

        LocalDate weekStart = targetDate.minusDays(6);
        List<FoodAnalysis> weekMeals = foodAnalysisRepository
                .findByUserIdAndAnalysisDateBetweenOrderByAnalysisDateDesc(
                        userId, weekStart.atStartOfDay(), dayEnd);

        List<DashboardResponse.DailyTrendPoint> weeklyTrend = buildDailySeries(weekStart, targetDate, weekMeals);

        double calConsumed = roundOne(cal);
        double calGoal = safe(user.getCalorieGoal());
        double remaining = roundOne(calGoal - calConsumed);

        return new DashboardResponse(
                user.getName(),
                targetDate.toString(),
                calConsumed,
                calGoal,
                remaining,
                roundOne(pro),
                safe(user.getProteinGoal()),
                roundOne(carb),
                safe(user.getCarbsGoal()),
                roundOne(fat),
                safe(user.getFatGoal()),
                todaysMeals.size(),
                mealsByType,
                weeklyTrend
        );
    }

    @Transactional(readOnly = true)
    public InsightsResponse getInsights(Long userId, int days) {
        User user = userService.getRequiredUser(userId);
        int lookbackDays = Math.max(7, Math.min(90, days));
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(lookbackDays - 1L);

        List<FoodAnalysis> meals = foodAnalysisRepository
                .findByUserIdAndAnalysisDateBetweenOrderByAnalysisDateDesc(
                        userId, startDate.atStartOfDay(), endDate.plusDays(1).atStartOfDay().minusNanos(1));

        List<DashboardResponse.DailyTrendPoint> dailySeries = buildDailySeries(startDate, endDate, meals);

        long activeDays = dailySeries.stream().filter(d -> d.mealCount() > 0).count();
        double sumCal = dailySeries.stream().mapToDouble(DashboardResponse.DailyTrendPoint::calories).sum();
        double sumPro = dailySeries.stream().mapToDouble(DashboardResponse.DailyTrendPoint::protein).sum();
        double sumCarb = dailySeries.stream().mapToDouble(DashboardResponse.DailyTrendPoint::carbs).sum();
        double sumFat = dailySeries.stream().mapToDouble(DashboardResponse.DailyTrendPoint::fat).sum();

        double divisor = activeDays > 0 ? activeDays : 1.0;
        double avgCal = activeDays > 0 ? roundOne(sumCal / divisor) : 0.0;
        double avgPro = activeDays > 0 ? roundOne(sumPro / divisor) : 0.0;
        double avgCarb = activeDays > 0 ? roundOne(sumCarb / divisor) : 0.0;
        double avgFat = activeDays > 0 ? roundOne(sumFat / divisor) : 0.0;

        double totalMacroCalories = (sumPro * 4.0) + (sumCarb * 4.0) + (sumFat * 9.0);
        double proShare = totalMacroCalories > 0 ? roundOne((sumPro * 4.0 / totalMacroCalories) * 100.0) : 0.0;
        double carbShare = totalMacroCalories > 0 ? roundOne((sumCarb * 4.0 / totalMacroCalories) * 100.0) : 0.0;
        double fatShare = totalMacroCalories > 0 ? roundOne(100.0 - proShare - carbShare) : 0.0;

        long daysWithinGoal = dailySeries.stream()
                .filter(d -> d.mealCount() > 0 && d.calories() <= user.getCalorieGoal() * 1.1 && d.calories() >= user.getCalorieGoal() * 0.75)
                .count();
        double adherence = activeDays > 0 ? roundOne(((double) daysWithinGoal / activeDays) * 100.0) : 0.0;

        List<InsightsResponse.WeeklyComparisonPoint> weeklyComparison = buildWeeklyComparison(endDate, meals);
        double thisWeekAvg = !weeklyComparison.isEmpty()
                ? weeklyComparison.get(weeklyComparison.size() - 1).avgCalories()
                : 0.0;
        double lastWeekAvg = weeklyComparison.size() >= 2
                ? weeklyComparison.get(weeklyComparison.size() - 2).avgCalories()
                : 0.0;

        return new InsightsResponse(
                (int) activeDays,
                meals.size(),
                avgCal,
                avgPro,
                avgCarb,
                avgFat,
                safe(user.getCalorieGoal()),
                safe(user.getProteinGoal()),
                safe(user.getCarbsGoal()),
                safe(user.getFatGoal()),
                adherence,
                proShare,
                carbShare,
                fatShare,
                thisWeekAvg,
                lastWeekAvg,
                dailySeries,
                weeklyComparison
        );
    }

    private List<DashboardResponse.DailyTrendPoint> buildDailySeries(
            LocalDate start, LocalDate end, List<FoodAnalysis> meals) {
        Map<LocalDate, List<FoodAnalysis>> grouped = new HashMap<>();
        for (FoodAnalysis m : meals) {
            LocalDate d = m.getAnalysisDate().toLocalDate();
            grouped.computeIfAbsent(d, k -> new ArrayList<>()).add(m);
        }

        List<DashboardResponse.DailyTrendPoint> points = new ArrayList<>();
        for (LocalDate cursor = start; !cursor.isAfter(end); cursor = cursor.plusDays(1)) {
            List<FoodAnalysis> dayMeals = grouped.getOrDefault(cursor, List.of());
            double cal = dayMeals.stream().mapToDouble(m -> safe(m.getTotalCalories())).sum();
            double pro = dayMeals.stream().mapToDouble(m -> safe(m.getTotalProtein())).sum();
            double carb = dayMeals.stream().mapToDouble(m -> safe(m.getTotalCarbs())).sum();
            double fat = dayMeals.stream().mapToDouble(m -> safe(m.getTotalFat())).sum();
            points.add(new DashboardResponse.DailyTrendPoint(
                    cursor.toString(),
                    cursor.format(DAY_LABEL_FMT),
                    roundOne(cal),
                    roundOne(pro),
                    roundOne(carb),
                    roundOne(fat),
                    dayMeals.size()
            ));
        }
        return points;
    }

    private List<InsightsResponse.WeeklyComparisonPoint> buildWeeklyComparison(
            LocalDate endDate, List<FoodAnalysis> meals) {
        List<InsightsResponse.WeeklyComparisonPoint> weeks = new ArrayList<>();
        for (int i = 3; i >= 0; i--) {
            LocalDate wEnd = endDate.minusDays(i * 7L);
            LocalDate wStart = wEnd.minusDays(6);
            List<FoodAnalysis> bucket = meals.stream()
                    .filter(m -> {
                        LocalDate d = m.getAnalysisDate().toLocalDate();
                        return !d.isBefore(wStart) && !d.isAfter(wEnd);
                    })
                    .toList();

            Set<LocalDate> activeDays = new HashSet<>();
            double cal = 0, pro = 0, carb = 0, fat = 0;
            for (FoodAnalysis m : bucket) {
                activeDays.add(m.getAnalysisDate().toLocalDate());
                cal += safe(m.getTotalCalories());
                pro += safe(m.getTotalProtein());
                carb += safe(m.getTotalCarbs());
                fat += safe(m.getTotalFat());
            }

            double div = activeDays.isEmpty() ? 1.0 : activeDays.size();
            String label = i == 0 ? "This Week" : (i == 1 ? "Last Week" : wStart.getMonthValue() + "/" + wStart.getDayOfMonth());
            weeks.add(new InsightsResponse.WeeklyComparisonPoint(
                    label,
                    activeDays.isEmpty() ? 0.0 : roundOne(cal / div),
                    activeDays.isEmpty() ? 0.0 : roundOne(pro / div),
                    activeDays.isEmpty() ? 0.0 : roundOne(carb / div),
                    activeDays.isEmpty() ? 0.0 : roundOne(fat / div),
                    bucket.size()
            ));
        }
        return weeks;
    }

    private double safe(Double val) {
        return val != null ? val : 0.0;
    }

    private double roundOne(double val) {
        return Math.round(val * 10.0) / 10.0;
    }
}
