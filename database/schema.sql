CREATE DATABASE IF NOT EXISTS vibefit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vibefit;

CREATE TABLE IF NOT EXISTS saved_looks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(100) NOT NULL,
  gender VARCHAR(30) NOT NULL,
  destination VARCHAR(80) NOT NULL,
  style VARCHAR(80) NOT NULL,
  base_color VARCHAR(40) NOT NULL,
  recommended_colors JSON NOT NULL,
  outfit_json JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_saved_session (session_id)
);

CREATE TABLE IF NOT EXISTS tryon_jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(100) NOT NULL,
  provider VARCHAR(80) NULL,
  status ENUM('pending','processing','completed','failed','demo') NOT NULL DEFAULT 'pending',
  input_image_name VARCHAR(255) NOT NULL,
  garment_description TEXT NOT NULL,
  result_url TEXT NULL,
  error_message TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tryon_session (session_id)
);
