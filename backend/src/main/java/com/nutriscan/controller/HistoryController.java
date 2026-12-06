package com.nutriscan.controller;

import com.nutriscan.dto.HistoryResponse;
import com.nutriscan.entity.MealType;
import com.nutriscan.entity.User;
import com.nutriscan.service.HistoryService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/history")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping("/daily")
    public ResponseEntity<HistoryResponse> daily(
            @AuthenticationPrincipal User user,
            @RequestParam(value = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(value = "mealType", required = false) MealType mealType) {
        LocalDate target = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(historyService.getHistoryRange(user.getId(), "daily", target, target, mealType));
    }

    @GetMapping("/weekly")
    public ResponseEntity<HistoryResponse> weekly(
            @AuthenticationPrincipal User user,
            @RequestParam(value = "endDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(value = "mealType", required = false) MealType mealType) {
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        LocalDate start = end.minusDays(6);
        return ResponseEntity.ok(historyService.getHistoryRange(user.getId(), "weekly", start, end, mealType));
    }

    @GetMapping("/monthly")
    public ResponseEntity<HistoryResponse> monthly(
            @AuthenticationPrincipal User user,
            @RequestParam(value = "endDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(value = "mealType", required = false) MealType mealType) {
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        LocalDate start = end.minusDays(29);
        return ResponseEntity.ok(historyService.getHistoryRange(user.getId(), "monthly", start, end, mealType));
    }
}
