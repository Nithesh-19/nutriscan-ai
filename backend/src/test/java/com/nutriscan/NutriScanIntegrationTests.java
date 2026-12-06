package com.nutriscan;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class NutriScanIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void endToEndAuthManualMealDashboardHistoryAndUserIsolation() throws Exception {
        // 1. Signup User A
        String signupA = """
                {"name":"Ananya Rao","email":"ananya@nutriscan.test","password":"Password123"}
                """;
        MvcResult signupResA = mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(signupA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("ananya@nutriscan.test"))
                .andReturn();

        String tokenA = objectMapper.readTree(signupResA.getResponse().getContentAsString())
                .get("token").asText();

        // 2. Search Indian foods in curated nutrition DB
        mockMvc.perform(get("/api/food/search").param("q", "biryani")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Chicken Biryani"));

        // 3. Log a manual meal (Chicken Biryani 250g -> 178*2.5=445 kcal)
        String manualMeal = """
                {
                  "mealName": "Hyderabadi Chicken Biryani",
                  "mealType": "LUNCH",
                  "items": [
                    {
                      "foodName": "Chicken Biryani",
                      "estimatedWeightGrams": 250
                    }
                  ]
                }
                """;
        MvcResult saveRes = mockMvc.perform(post("/api/food/manual")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(manualMeal))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalCalories").value(445.0))
                .andExpect(jsonPath("$.totalProtein").value(21.5))
                .andReturn();

        long mealId = objectMapper.readTree(saveRes.getResponse().getContentAsString()).get("id").asLong();

        // 4. Verify Dashboard summary reflects real saved data
        mockMvc.perform(get("/api/dashboard/summary")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.caloriesConsumed").value(445.0))
                .andExpect(jsonPath("$.mealsLoggedToday").value(1));

        // 5. Verify History & Insights
        mockMvc.perform(get("/api/history/daily")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMeals").value(1));

        mockMvc.perform(get("/api/dashboard/insights")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMealsLogged").value(1));

        // 6. Update goals
        mockMvc.perform(put("/api/user/goals")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"calorieGoal\":2200,\"proteinGoal\":130,\"carbsGoal\":240,\"fatGoal\":70}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.calorieGoal").value(2200.0));

        // 7. Signup User B and verify User B cannot read or delete User A's meal
        MvcResult signupResB = mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Rohan Verma\",\"email\":\"rohan@nutriscan.test\",\"password\":\"Password123\"}"))
                .andExpect(status().isCreated())
                .andReturn();

        String tokenB = objectMapper.readTree(signupResB.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/food/" + mealId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/food/" + mealId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // 8. Analyze image when GEMINI_API_KEY is missing returns explicit 503 error (never fake data)
        MockMultipartFile img = new MockMultipartFile("image", "meal.jpg", "image/jpeg", new byte[]{10, 20, 30});
        mockMvc.perform(multipart("/api/food/analyze")
                        .file(img)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("GEMINI_NOT_CONFIGURED"));

        // 9. Recalculate endpoint computes accurate totals
        MvcResult recalc = mockMvc.perform(post("/api/food/recalculate")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"foodName\":\"Idli\",\"estimatedWeightGrams\":150},{\"foodName\":\"Sambar\",\"estimatedWeightGrams\":200}]}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode recalcNode = objectMapper.readTree(recalc.getResponse().getContentAsString());
        assertThat(recalcNode.get("totalCalories").asDouble()).isEqualTo(367.0);
    }
}
