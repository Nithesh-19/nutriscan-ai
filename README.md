# NutriScan AI

**Understand your food. Own your nutrition.**

NutriScan AI is a full-stack food recognition and nutrition tracking platform built with **React + Vite** and **Spring Boot 3 (Java 21) + MySQL 8.0**, powered by **Google Gemini Vision** and an extensible **Indian & USDA FoodData Central** nutrition engine.

---

## Project Structure

```
nutriscan-ai/
├── backend/       # Spring Boot 3.4.5 REST API (Java 21, JPA, Security + JWT, Gemini & USDA services)
├── frontend/      # React 19 + Vite 8 editorial wellness web application
├── database/      # MySQL 8.0 reference DDL (schema.sql)
└── .env.example   # Required & optional environment variables
```

---

## Environment Configuration

Set the following environment variables (in your OS, IntelliJ IDEA Run Configuration, or shell session before starting the backend):

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `DB_URL` | Optional | `jdbc:mysql://localhost:3306/nutriscan_ai?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | MySQL 8.0 connection URL |
| `DB_USERNAME` | Optional | `root` | MySQL username |
| `DB_PASSWORD` | **Yes (MySQL)** | *(empty)* | MySQL password |
| `JWT_SECRET` | **Recommended** | dev fallback | Secret key (32+ chars) for signing JWT tokens |
| `GEMINI_API_KEY` | **Yes (AI Scan)** | *(empty)* | Google Gemini API key for meal photo recognition |
| `GEMINI_MODEL` | Optional | `gemini-3.8-flash` | Configurable Gemini Vision model |
| `USDA_API_KEY` | Optional | *(empty)* | USDA FoodData Central API key (curated Indian & whole-foods dataset works out of the box) |

> **Note:** Never commit real secrets. Keep secrets out of frontend code—the React client communicates exclusively with the Spring Boot backend.

---

## Running the Backend (IntelliJ IDEA or Terminal)

1. Ensure **MySQL Server 8.0** is running (`localhost:3306`). Optionally run [`database/schema.sql`](./database/schema.sql) in **MySQL Workbench** (Hibernate also creates/updates tables automatically on startup).
2. Set `DB_PASSWORD`, `GEMINI_API_KEY`, and optionally `USDA_API_KEY` and `JWT_SECRET`.
3. Run tests (uses isolated H2 in-memory profile `test`):
   ```powershell
   cd backend
   mvn test
   ```
4. Start the Spring Boot server on `http://localhost:8080`:
   ```powershell
   mvn spring-boot:run
   ```

---

## Running the Frontend (VS Code or Antigravity)

1. Install packages and start Vite (`http://localhost:5173`, proxying `/api` and `/uploads` to `localhost:8080`):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
2. Build for production:
   ```powershell
   npm run build
   ```
