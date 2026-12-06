package com.nutriscan.controller;

import com.nutriscan.dto.UpdateGoalsRequest;
import com.nutriscan.dto.UpdateProfileRequest;
import com.nutriscan.dto.UserProfileResponse;
import com.nutriscan.entity.User;
import com.nutriscan.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userService.getProfile(user.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(user.getId(), request));
    }

    @PutMapping("/goals")
    public ResponseEntity<UserProfileResponse> updateGoals(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateGoalsRequest request) {
        return ResponseEntity.ok(userService.updateGoals(user.getId(), request));
    }
}
