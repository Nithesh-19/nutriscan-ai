# NutriScan AI — Implementation & Workflow Guide

**Tagline:** *Understand your food. Own your nutrition.*  
**Stack:** React 19 + Vite 8 (Frontend) · Spring Boot 3.4.5 + Java 21 (Backend) · MySQL 8.0 (Database) · Google Gemini Vision + Curated Indian & USDA Nutrition Engine

---

## 1. What Was Implemented

### A. Frontend (`frontend/src/`)
1. **Design System & Visual Identity**
   - [`styles/tokens.css`](frontend/src/styles/tokens.css) and [`styles/global.css`](frontend/src/styles/global.css): Light-only *Premium Editorial Wellness* theme (`#F7F7EF` canvas, `#FFFFFF` cards, `#174D38` forest green, `#A8BDA6` sage, `#D9E9A5` soft lime, `#E5E9E1` thin borders).
   - Typography: `DM Serif Display` (editorial headings), `DM Sans` (body/UI), and `Manrope` (tabular nutrition metrics).
   - Motion (`motion/react` with `<MotionConfig reducedMotion="user">`): subtle page transitions, animated macro progress bars, numeric counters, and scanning-line animation.

2. **Public Website** ([`PublicLayout.jsx`](frontend/src/components/layout/PublicLayout.jsx))
   - **Landing Page** ([`LandingPage.jsx`](frontend/src/pages/public/LandingPage.jsx)): Asymmetric hero (*"Know what's on your plate."*), 3-step *How it works*, Food Recognition Showcase with 6 bespoke editorial meal photographs (`frontend/public/images/`), macro tracking pillars, workspace preview, benefits, final CTA, and footer.
   - **Informational & Auth Pages:** [`HowItWorksPage.jsx`](frontend/src/pages/public/HowItWorksPage.jsx), [`FeaturesPage.jsx`](frontend/src/pages/public/FeaturesPage.jsx), [`AboutPage.jsx`](frontend/src/pages/public/AboutPage.jsx), [`LoginPage.jsx`](frontend/src/pages/public/LoginPage.jsx), and [`SignupPage.jsx`](frontend/src/pages/public/SignupPage.jsx).

3. **Authenticated Application** ([`AppLayout.jsx`](frontend/src/components/layout/AppLayout.jsx), protected by [`ProtectedRoute.jsx`](frontend/src/components/common/ProtectedRoute.jsx))
   - **Dashboard** ([`DashboardPage.jsx`](frontend/src/pages/app/DashboardPage.jsx)): Personalized greeting, daily calorie budget & remaining kcal, protein/carbs/fat progress bars, today's logged meals grouped by Breakfast/Lunch/Dinner/Snacks, Recharts 7-day calorie bar chart & macro split pie chart, and clean empty states.
   - **AI Food Scanner** ([`ScannerPage.jsx`](frontend/src/pages/app/ScannerPage.jsx)): Drag-and-drop image upload (JPG, JPEG, PNG, WebP up to 10 MB), scanning-line overlay with processing messages, editable detected items (name & weight in grams), confidence badges, uncertain-item warnings, live backend recalculation, meal slot/label/notes, and save-to-log.
   - **Manual Food Entry** ([`ManualFoodModal.jsx`](frontend/src/components/food/ManualFoodModal.jsx)): Search curated Indian & USDA foods, enter custom gram weights or per-100g macros, preview calories/macros, and either append to a scanned meal or log directly.
   - **Nutrition History** ([`HistoryPage.jsx`](frontend/src/pages/app/HistoryPage.jsx)): Daily, Weekly, and Monthly diary views with date picker, meal-slot filter, period macro totals, per-item breakdown, and meal deletion.
   - **Nutrition Insights** ([`InsightsPage.jsx`](frontend/src/pages/app/InsightsPage.jsx)): 7/30/90-day average daily calories & protein, goal adherence %, protein area chart, macro calorie percentage chart, and weekly comparison bar chart.
   - **Profile & Goals** ([`ProfilePage.jsx`](frontend/src/pages/app/ProfilePage.jsx)): Edit personal details (name, height, weight, age, activity level, diet preference) and daily calorie/macro targets with a 25/45/30 macro split helper.

4. **Frontend API & State Layer**
   - [`AuthContext.jsx`](frontend/src/context/AuthContext.jsx): Manages JWT token persistence (`localStorage`), session verification (`/api/auth/me`), login, signup, and logout.
   - [`api.js`](frontend/src/services/api.js), [`authService.js`](frontend/src/services/authService.js), [`foodService.js`](frontend/src/services/foodService.js), [`dashboardService.js`](frontend/src/services/dashboardService.js), [`userService.js`](frontend/src/services/userService.js): Axios client with automatic `Authorization: Bearer <token>` injection and 401 session-expiry handling.

---

### B. Backend (`backend/src/main/java/com/nutriscan/`)
1. **Database Entities & Repositories**
   - [`User.java`](backend/src/main/java/com/nutriscan/entity/User.java) (`users` table): Account credentials (`passwordHash` via BCrypt), body metrics, and daily calorie/macro goals.
   - [`FoodAnalysis.java`](backend/src/main/java/com/nutriscan/entity/FoodAnalysis.java) (`food_analyses` table): Saved meal header (`mealName`, `mealType`, `sourceType` `AI_SCAN`/`MANUAL`, `imagePath`, `analysisDate`, aggregated macro totals).
   - [`FoodItem.java`](backend/src/main/java/com/nutriscan/entity/FoodItem.java) (`food_items` table): Individual dish items (`foodName`, `estimatedWeightGrams`, calculated macros, per-100g reference values, `confidence`, `cookingMethod`, `nutritionSource`, `uncertain`).
   - [`NutritionEntry.java`](backend/src/main/java/com/nutriscan/entity/NutritionEntry.java) (`nutrition_entries` table): Extensible per-100g food composition catalog seeded by [`DataSeeder.java`](backend/src/main/java/com/nutriscan/config/DataSeeder.java) with Indian dishes (Idli, Sambar, Masala Dosa, Coconut Chutney, Chicken Biryani, Chapati, Dal Tadka, Paneer Butter Masala, Poha, Upma, etc.) and whole-food staples.

2. **Core Services**
   - [`AuthService.java`](backend/src/main/java/com/nutriscan/service/AuthService.java) & [`JwtService.java`](backend/src/main/java/com/nutriscan/config/JwtService.java): Signup, login, BCrypt hashing, and HMAC-SHA256 JWT generation/validation.
   - [`GeminiService.java`](backend/src/main/java/com/nutriscan/service/GeminiService.java): Validates image MIME type & size, encodes to Base64, calls Google Gemini `generateContent` with `responseMimeType: "application/json"` (default `gemini-3.5-flash` with automatic `503` capacity fallback), and handles auth, rate-limit, timeout, malformed JSON, non-food images, and uncertain items.
   - [`NutritionService.java`](backend/src/main/java/com/nutriscan/service/NutritionService.java): Matches detected foods against `nutrition_entries` first, falls back to USDA FoodData Central `/v1/foods/search` if `USDA_API_KEY` is configured, or uses a clearly flagged reference estimate if unmapped.
   - [`ImageStorageService.java`](backend/src/main/java/com/nutriscan/service/ImageStorageService.java): Saves uploaded meal photos to `uploads/user-{id}/` on disk instead of storing binary blobs in MySQL.
   - [`FoodAnalysisService.java`](backend/src/main/java/com/nutriscan/service/FoodAnalysisService.java), [`DashboardService.java`](backend/src/main/java/com/nutriscan/service/DashboardService.java), [`HistoryService.java`](backend/src/main/java/com/nutriscan/service/HistoryService.java), [`UserService.java`](backend/src/main/java/com/nutriscan/service/UserService.java): Orchestrates analysis, recalculation, user-isolated CRUD, and real-data aggregations.

3. **REST API Endpoints**
   - **Auth:** `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
   - **Food & Scanner:** `POST /api/food/analyze`, `POST /api/food/recalculate`, `POST /api/food/save`, `POST /api/food/manual`, `GET /api/food/search?q=...`, `GET /api/food/history`, `GET /api/food/{id}`, `DELETE /api/food/{id}`
   - **Dashboard & Insights:** `GET /api/dashboard/summary`, `GET /api/dashboard/insights?days=30`
   - **History:** `GET /api/history/daily`, `GET /api/history/weekly`, `GET /api/history/monthly`
   - **User:** `GET /api/user/profile`, `PUT /api/user/profile`, `PUT /api/user/goals`
   - **Health:** `GET /api/health`

---

## 2. How It Works Under the Hood

### System Architecture
```
[React + Vite UI :5173]
   │  Axios + JWT Bearer Token (proxied /api & /uploads)
   ▼
[Spring Boot REST API :8085]
   ├── Security Filter Chain (JwtAuthenticationFilter + BCrypt)
   ├── GeminiService ──────────► Google Gemini Vision API (gemini-3.5-flash)
   ├── NutritionService ───────► Curated Indian/Whole-Food DB + USDA FDC API
   ├── ImageStorageService ────► Local disk (backend/uploads/user-{id}/...)
   └── JPA / Hibernate ────────► MySQL 8.0 (nutriscan_ai)
```

### Nutrition Calculation Formula
Every food item resolves to a **per-100g** nutritional profile (`caloriesPer100g`, `proteinPer100g`, `carbsPer100g`, `fatPer100g`). For any portion weight in grams:

$$\text{Total Nutrient} = \frac{\text{Nutrient per 100g} \times \text{Estimated Weight (g)}}{100}$$

Meal totals in `food_analyses` are computed by summing all child `food_items` on the server before saving.

---

## 3. End-to-End Workflows

### Workflow 1: AI Meal Photo Scanning (`AI_SCAN`)
```mermaid
sequenceDiagram
    actor User
    participant UI as ScannerPage (React)
    participant API as FoodController (Spring Boot)
    participant Gemini as GeminiService
    participant Nutri as NutritionService
    participant DB as MySQL (nutriscan_ai)

    User->>UI: Drag & drop meal photo (JPG/PNG/WebP)
    UI->>UI: Client validation (MIME type & <= 10 MB)
    User->>UI: Click "Analyze Meal"
    UI->>API: POST /api/food/analyze (multipart/form-data)
    API->>Gemini: Validate, Base64 encode & call generateContent
    Gemini-->>API: JSON { foodDetected, foods[{ name, grams, confidence, uncertain }] }
    alt No food detected
        API-->>UI: foodDetected=false + explanation
        UI-->>User: Prompt to retry or switch to Manual Entry
    else Food items detected
        API->>Nutri: Lookup per-100g macros & scale by grams
        API-->>UI: FoodAnalysisResponse (items, totals, imagePath, disclaimer)
        User->>UI: Edit names/weights, remove or add items
        UI->>API: POST /api/food/recalculate (optional server refresh)
        User->>UI: Select meal slot & click "Save Meal"
        UI->>API: POST /api/food/save
        API->>DB: Persist FoodAnalysis + FoodItems
        DB-->>UI: 201 Created -> redirect to Dashboard
    end
```

### Workflow 2: Manual Food Logging (`MANUAL`)
1. User clicks **Add Food Manually** on the Dashboard or Scanner page.
2. [`ManualFoodModal.jsx`](frontend/src/components/food/ManualFoodModal.jsx) queries `GET /api/food/search?q=...`, returning matches from `nutrition_entries` (and USDA FDC if `USDA_API_KEY` is configured).
3. User selects a dish (or enters custom food + per-100g values), adjusts grams, selects the meal slot (`BREAKFAST`, `LUNCH`, `DINNER`, `SNACK`), and submits `POST /api/food/manual`.
4. Backend calculates exact macros, saves the `FoodAnalysis` record (`sourceType = MANUAL`), and Dashboard totals update immediately.

### Workflow 3: Authentication & User Isolation
1. **Signup (`POST /api/auth/signup`):** Validates name, email, and password (min 8 chars with letter + number), hashes password with BCrypt, creates `User` with default goals (`2000 kcal`, `100g P`, `250g C`, `65g F`), and returns a signed JWT.
2. **Login (`POST /api/auth/login`):** Verifies BCrypt hash and issues a 24-hour JWT.
3. **Protected Requests:** [`JwtAuthenticationFilter.java`](backend/src/main/java/com/nutriscan/config/JwtAuthenticationFilter.java) extracts the user from the Bearer token. Every repository query scopes reads and deletes by `user.id`, preventing cross-user access.

### Workflow 4: Analytics, History & Goals
- **Dashboard (`GET /api/dashboard/summary`):** Aggregates today's meals by `mealType`, calculates remaining calories against `user.calorieGoal`, and builds the 7-day trend array.
- **History (`GET /api/history/daily|weekly|monthly`):** Filters saved meals by date window and optional `mealType`, and allows deleting records via `DELETE /api/food/{id}`.
- **Insights (`GET /api/dashboard/insights?days=30`):** Computes active-day averages, macro calorie shares, goal adherence %, and week-over-week comparisons from persisted `food_analyses`.
- **Profile & Goals (`PUT /api/user/profile`, `PUT /api/user/goals`):** Persists user body metrics, dietary preference, and updated daily targets.

---

## 4. Environment & Running Locally

Configure secrets via environment variables (never commit real keys):

```powershell
# Backend (from nutriscan-ai/backend)
$env:DB_PASSWORD="your_mysql_password"
$env:GEMINI_API_KEY="your_google_gemini_api_key"
$env:GEMINI_MODEL="gemini-3.5-flash"   # optional; defaults to gemini-3.5-flash
$env:USDA_API_KEY="your_usda_key"      # optional
mvn spring-boot:run "-Dspring-boot.run.arguments=--server.port=8085"
```

```powershell
# Frontend (from nutriscan-ai/frontend)
$env:VITE_PROXY_TARGET="http://localhost:8085"
npm run dev -- --port 5173
```

- **Reference MySQL Schema:** [`database/schema.sql`](database/schema.sql)
- **Automated Tests:** `mvn test -o` in `backend/` (runs unit & MockMvc integration tests using the isolated `test` profile).
