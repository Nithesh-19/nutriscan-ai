package com.nutriscan.controller;

import com.nutriscan.dto.DashboardResponse;
import com.nutriscan.dto.InsightsResponse;
import com.nutriscan.entity.User;
import com.nutriscan.service.DashboardService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardResponse> getSummary(
            @AuthenticationPrincipal User user,
            @RequestParam(value = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(dashboardService.getSummary(user.getId(), date));
    }

    @GetMapping("/insights")
    public ResponseEntity<InsightsResponse> getInsights(
            @AuthenticationPrincipal User user,
            @RequestParam(value = "days", defaultValue = "30") int days) {
        return ResponseEntity.ok(dashboardService.getInsights(user.getId(), days));
    }
}
