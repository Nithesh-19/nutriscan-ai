package com.nutriscan.config;

import com.nutriscan.entity.NutritionEntry;
import com.nutriscan.repository.NutritionEntryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final String CURATED_INDIAN_SOURCE = "Curated Indian & Whole Foods Dataset";
    private static final String USDA_REF_SOURCE = "USDA Reference Values";

    private final NutritionEntryRepository nutritionEntryRepository;

    public DataSeeder(NutritionEntryRepository nutritionEntryRepository) {
        this.nutritionEntryRepository = nutritionEntryRepository;
    }

    @Override
    public void run(String... args) {
        if (nutritionEntryRepository.count() > 0) {
            return;
        }

        List<NutritionEntry> entries = List.of(
                // South Indian Favorites
                new NutritionEntry("Idli", "steamed idli, rice idli, rava idli, south indian idli", "Grain & Breakfast", "Indian",
                        146, 4.2, 29.5, 0.8, 120, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Sambar", "sambar, lentil vegetable stew, south indian sambar", "Curry & Lentils", "Indian",
                        74, 3.6, 10.8, 1.8, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Masala Dosa", "dosa, masala dosa, plain dosa, crispy dosa", "Grain & Breakfast", "Indian",
                        196, 4.4, 30.2, 6.4, 175, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Plain Dosa", "sada dosa, paper dosa, crispy crepe", "Grain & Breakfast", "Indian",
                        168, 4.1, 28.0, 4.2, 120, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Coconut Chutney", "nariyal chutney, white chutney, dosa chutney", "Condiment", "Indian",
                        182, 2.9, 9.4, 15.1, 45, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Tomato Chutney", "kara chutney, red chutney, onion tomato chutney", "Condiment", "Indian",
                        92, 1.8, 10.5, 4.9, 45, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Medu Vada", "vada, urad dal vada, sambar vada", "Snack & Breakfast", "Indian",
                        285, 9.8, 31.2, 13.5, 80, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Upma", "rava upma, suji upma, semolina upma", "Grain & Breakfast", "Indian",
                        138, 3.5, 21.8, 4.1, 200, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Poha", "kanda poha, flattened rice, beaten rice", "Grain & Breakfast", "Indian",
                        132, 2.8, 24.5, 2.7, 180, CURATED_INDIAN_SOURCE),

                // North Indian & Main Dishes
                new NutritionEntry("Chicken Biryani", "hyderabadi biryani, chicken dum biryani, biryani", "Rice & Main", "Indian",
                        178, 8.6, 23.4, 5.6, 280, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Vegetable Biryani", "veg biryani, paneer biryani, veg pulao", "Rice & Main", "Indian",
                        148, 3.8, 24.6, 3.9, 250, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Chapati", "roti, phulka, whole wheat flatbread, atta roti", "Bread", "Indian",
                        264, 8.7, 49.5, 3.4, 70, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Paratha", "aloo paratha, plain paratha, wheat paratha", "Bread", "Indian",
                        292, 6.9, 41.0, 11.2, 110, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Naan", "garlic naan, butter naan, tandoori naan", "Bread", "Indian",
                        290, 8.8, 48.2, 6.8, 95, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Paneer Butter Masala", "paneer curry, paneer makhani, shahi paneer", "Curry", "Indian",
                        215, 7.6, 8.8, 16.8, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Palak Paneer", "spinach paneer, saag paneer", "Curry", "Indian",
                        148, 7.4, 5.9, 10.6, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Dal Tadka", "yellow dal, toor dal, dal fry, lentil curry", "Curry & Lentils", "Indian",
                        108, 5.6, 14.8, 3.1, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Rajma", "rajma masala, red kidney bean curry", "Curry & Lentils", "Indian",
                        118, 6.2, 17.5, 2.7, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Chole", "chana masala, chickpea curry", "Curry & Lentils", "Indian",
                        136, 6.4, 18.8, 3.9, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Tandoori Chicken", "grilled spiced chicken, chicken tikka", "Protein", "Indian",
                        174, 24.5, 3.2, 7.1, 160, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Cucumber Raita", "raita, curd raita, yogurt dip", "Side & Dairy", "Indian",
                        62, 3.1, 4.9, 3.2, 90, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Steamed Basmati Rice", "white rice, cooked rice, jeera rice, chawal", "Grain", "Indian",
                        130, 2.7, 28.2, 0.3, 180, CURATED_INDIAN_SOURCE),
                new NutritionEntry("Curd", "plain yogurt, dahi", "Dairy", "Indian",
                        61, 3.5, 4.7, 3.3, 120, CURATED_INDIAN_SOURCE),

                // Eggs, Poultry, Fish & Plant Protein
                new NutritionEntry("Boiled Egg", "hard boiled egg, soft boiled egg, poached egg, egg", "Protein", "International",
                        155, 12.6, 1.1, 10.6, 100, USDA_REF_SOURCE),
                new NutritionEntry("Scrambled Eggs", "egg bhurji, omelette, fried egg", "Protein", "International",
                        149, 10.0, 1.6, 11.0, 120, USDA_REF_SOURCE),
                new NutritionEntry("Grilled Chicken Breast", "chicken breast, roasted chicken, herb chicken", "Protein", "International",
                        165, 31.0, 0.0, 3.6, 150, USDA_REF_SOURCE),
                new NutritionEntry("Grilled Salmon", "salmon fillet, baked salmon", "Protein", "International",
                        208, 20.4, 0.0, 13.4, 150, USDA_REF_SOURCE),
                new NutritionEntry("Firm Tofu", "pan seared tofu, grilled tofu", "Protein", "International",
                        144, 15.8, 2.8, 8.7, 130, USDA_REF_SOURCE),
                new NutritionEntry("Paneer", "cottage cheese, grilled paneer", "Protein", "Indian",
                        265, 18.3, 3.4, 20.8, 100, CURATED_INDIAN_SOURCE),

                // Fruits, Vegetables & Whole Foods
                new NutritionEntry("Mango", "ripe mango, sliced mango, alphonso mango", "Fruit", "Whole Food",
                        60, 0.8, 15.0, 0.4, 150, USDA_REF_SOURCE),
                new NutritionEntry("Banana", "ripe banana, yellow banana", "Fruit", "Whole Food",
                        89, 1.1, 22.8, 0.3, 118, USDA_REF_SOURCE),
                new NutritionEntry("Apple", "fresh apple, sliced apple", "Fruit", "Whole Food",
                        52, 0.3, 13.8, 0.2, 150, USDA_REF_SOURCE),
                new NutritionEntry("Mixed Berries", "blueberries, raspberries, strawberries", "Fruit", "Whole Food",
                        50, 0.9, 11.8, 0.3, 100, USDA_REF_SOURCE),
                new NutritionEntry("Avocado", "sliced avocado, avocado", "Fruit & Healthy Fat", "Whole Food",
                        160, 2.0, 8.5, 14.7, 75, USDA_REF_SOURCE),
                new NutritionEntry("Mixed Green Salad", "spinach salad, garden salad, leafy greens", "Vegetable", "Whole Food",
                        25, 2.1, 4.1, 0.3, 120, USDA_REF_SOURCE),
                new NutritionEntry("Roasted Sweet Potato", "sweet potato, shakarkandi", "Vegetable & Carb", "Whole Food",
                        90, 2.0, 20.7, 0.2, 130, USDA_REF_SOURCE),
                new NutritionEntry("Cherry Tomatoes", "tomatoes, roasted tomatoes", "Vegetable", "Whole Food",
                        18, 0.9, 3.9, 0.2, 80, USDA_REF_SOURCE),
                new NutritionEntry("Broccoli", "steamed broccoli, roasted broccoli", "Vegetable", "Whole Food",
                        35, 2.4, 7.2, 0.4, 120, USDA_REF_SOURCE),

                // Everyday International Staples
                new NutritionEntry("Sourdough Bread", "toast, whole grain bread, sourdough toast", "Grain & Bread", "International",
                        265, 9.0, 51.0, 1.8, 60, USDA_REF_SOURCE),
                new NutritionEntry("Cooked Oatmeal", "oats porridge, rolled oats", "Grain & Breakfast", "International",
                        71, 2.5, 12.0, 1.5, 220, USDA_REF_SOURCE),
                new NutritionEntry("Greek Yogurt", "plain greek yogurt, strained yogurt", "Dairy & Protein", "International",
                        59, 10.2, 3.6, 0.4, 150, USDA_REF_SOURCE),
                new NutritionEntry("Almonds", "roasted almonds, raw almonds, mixed nuts", "Nuts & Seeds", "Whole Food",
                        579, 21.2, 21.6, 49.9, 28, USDA_REF_SOURCE),
                new NutritionEntry("Quinoa", "cooked quinoa, quinoa bowl", "Grain", "International",
                        120, 4.4, 21.3, 1.9, 160, USDA_REF_SOURCE),
                new NutritionEntry("Filter Coffee with Milk", "coffee, latte, chai, milk tea", "Beverage", "Indian",
                        48, 2.1, 5.4, 1.9, 180, CURATED_INDIAN_SOURCE)
        );

        nutritionEntryRepository.saveAll(entries);
    }
}
