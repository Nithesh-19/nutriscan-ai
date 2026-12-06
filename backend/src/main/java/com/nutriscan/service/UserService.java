package com.nutriscan.service;

import com.nutriscan.dto.UpdateGoalsRequest;
import com.nutriscan.dto.UpdateProfileRequest;
import com.nutriscan.dto.UserProfileResponse;
import com.nutriscan.entity.User;
import com.nutriscan.exception.ResourceNotFoundException;
import com.nutriscan.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getRequiredUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    public UserProfileResponse getProfile(Long userId) {
        return toResponse(getRequiredUser(userId));
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = getRequiredUser(userId);
        user.setName(request.name().trim());
        user.setHeightCm(request.heightCm());
        user.setWeightKg(request.weightKg());
        user.setAge(request.age());
        user.setActivityLevel(request.activityLevel().trim().toUpperCase());
        user.setDietPreference(request.dietPreference().trim().toUpperCase());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserProfileResponse updateGoals(Long userId, UpdateGoalsRequest request) {
        User user = getRequiredUser(userId);
        user.setCalorieGoal(roundOne(request.calorieGoal()));
        user.setProteinGoal(roundOne(request.proteinGoal()));
        user.setCarbsGoal(roundOne(request.carbsGoal()));
        user.setFatGoal(roundOne(request.fatGoal()));
        return toResponse(userRepository.save(user));
    }

    public UserProfileResponse toResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getHeightCm(),
                user.getWeightKg(),
                user.getAge(),
                user.getActivityLevel(),
                user.getDietPreference(),
                user.getCalorieGoal(),
                user.getProteinGoal(),
                user.getCarbsGoal(),
                user.getFatGoal()
        );
    }

    private double roundOne(double val) {
        return Math.round(val * 10.0) / 10.0;
    }
}
