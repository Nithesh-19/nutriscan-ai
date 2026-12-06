-- NutriScan AI — MySQL 8.0 Reference Schema
-- Hibernate JPA (spring.jpa.hibernate.ddl-auto=update) also manages this schema automatically.
-- Use this script in MySQL Workbench if you wish to inspect or initialize the database manually.

CREATE DATABASE IF NOT EXISTS nutriscan_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE nutriscan_ai;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  height_cm DOUBLE NULL,
  weight_kg DOUBLE NULL,
  age INT NULL,
  activity_level VARCHAR(40) NOT NULL DEFAULT 'MODERATE',
  diet_preference VARCHAR(40) NOT NULL DEFAULT 'BALANCED',
  calorie_goal DOUBLE NOT NULL DEFAULT 2000,
  protein_goal DOUBLE NOT NULL DEFAULT 100,
  carbs_goal DOUBLE NOT NULL DEFAULT 250,
  fat_goal DOUBLE NOT NULL DEFAULT 65,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS food_analyses (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  meal_name VARCHAR(180) NOT NULL,
  meal_type VARCHAR(20) NOT NULL,
  source_type VARCHAR(20) NOT NULL,
  image_path VARCHAR(500) NULL,
  analysis_date DATETIME(6) NOT NULL,
  notes VARCHAR(500) NULL,
  total_calories DOUBLE NOT NULL DEFAULT 0,
  total_protein DOUBLE NOT NULL DEFAULT 0,
  total_carbs DOUBLE NOT NULL DEFAULT 0,
  total_fat DOUBLE NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  INDEX idx_food_analyses_user_date (user_id, analysis_date),
  CONSTRAINT fk_food_analyses_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS food_items (
  id BIGINT NOT NULL AUTO_INCREMENT,
  analysis_id BIGINT NOT NULL,
  food_name VARCHAR(180) NOT NULL,
  estimated_weight_grams DOUBLE NOT NULL,
  calories DOUBLE NOT NULL,
  protein DOUBLE NOT NULL,
  carbs DOUBLE NOT NULL,
  fat DOUBLE NOT NULL,
  calories_per_100g DOUBLE NOT NULL,
  protein_per_100g DOUBLE NOT NULL,
  carbs_per_100g DOUBLE NOT NULL,
  fat_per_100g DOUBLE NOT NULL,
  confidence DOUBLE NULL,
  cooking_method VARCHAR(160) NULL,
  nutrition_source VARCHAR(120) NOT NULL,
  uncertain BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id),
  INDEX idx_food_items_analysis (analysis_id),
  CONSTRAINT fk_food_items_analysis
    FOREIGN KEY (analysis_id) REFERENCES food_analyses (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS nutrition_entries (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(160) NOT NULL,
  aliases VARCHAR(500) NULL,
  category VARCHAR(80) NOT NULL,
  cuisine VARCHAR(80) NOT NULL,
  calories_per_100g DOUBLE NOT NULL,
  protein_per_100g DOUBLE NOT NULL,
  carbs_per_100g DOUBLE NOT NULL,
  fat_per_100g DOUBLE NOT NULL,
  default_serving_grams DOUBLE NOT NULL DEFAULT 150,
  source VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  INDEX idx_nutrition_entries_name (name)
) ENGINE=InnoDB;
