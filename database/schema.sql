-- AgriBid MySQL 8.0 Schema
-- Compatible with MySQL Workbench (run this script to create tables & EER relationships)

CREATE DATABASE IF NOT EXISTS agribid
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agribid;

-- 1. Users (Farmers, Dealers, Admins)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NULL,
  role ENUM('farmer', 'dealer', 'admin') NOT NULL DEFAULT 'farmer',
  profile_photo_url TEXT NULL,
  farm_location VARCHAR(255) NULL,
  aadhaar_doc_url TEXT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  total_purchases INT UNSIGNED NOT NULL DEFAULT 0,
  trust_score TINYINT UNSIGNED NOT NULL DEFAULT 80,
  language ENUM('en', 'ta', 'hi') NOT NULL DEFAULT 'en',
  notifications_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_mobile (mobile),
  KEY idx_users_role (role)
) ENGINE=InnoDB;

-- 2. Farmer Main Crops (normalized from FarmerProfileSetupScreen)
CREATE TABLE IF NOT EXISTS user_main_crops (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  crop_name VARCHAR(80) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_crop (user_id, crop_name),
  CONSTRAINT fk_user_main_crops_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. OTP Verification Codes
CREATE TABLE IF NOT EXISTS otp_codes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mobile VARCHAR(20) NOT NULL,
  code VARCHAR(10) NOT NULL,
  expires_at DATETIME NOT NULL,
  verified_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_otp_mobile (mobile)
) ENGINE=InnoDB;

-- 4. Crops Listed for Bidding
CREATE TABLE IF NOT EXISTS crops (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  farmer_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit ENUM('kg', 'quintal', 'ton') NOT NULL DEFAULT 'kg',
  quality_grade VARCHAR(10) NOT NULL DEFAULT 'A',
  quality_score TINYINT UNSIGNED NOT NULL DEFAULT 90,
  freshness VARCHAR(60) NOT NULL DEFAULT 'Excellent',
  color_quality VARCHAR(60) NOT NULL DEFAULT 'Very Good',
  defects_note VARCHAR(120) NOT NULL DEFAULT 'None Detected',
  estimated_price DECIMAL(12, 2) NOT NULL,
  min_price DECIMAL(12, 2) NOT NULL,
  location VARCHAR(255) NOT NULL,
  status ENUM('draft', 'live', 'sold', 'completed') NOT NULL DEFAULT 'live',
  bidding_ends_at DATETIME NULL,
  posted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_crops_farmer (farmer_id),
  KEY idx_crops_status (status),
  CONSTRAINT fk_crops_farmer
    FOREIGN KEY (farmer_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Crop Images (up to 5 per crop)
CREATE TABLE IF NOT EXISTS crop_images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id BIGINT UNSIGNED NOT NULL,
  image_url TEXT NOT NULL,
  display_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_crop_images_crop (crop_id),
  CONSTRAINT fk_crop_images_crop
    FOREIGN KEY (crop_id) REFERENCES crops (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Bids Placed by Dealers
CREATE TABLE IF NOT EXISTS bids (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id BIGINT UNSIGNED NOT NULL,
  dealer_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  pickup_date DATE NOT NULL,
  status ENUM('pending', 'accepted', 'rejected', 'withdrawn') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_bids_crop (crop_id),
  KEY idx_bids_dealer (dealer_id),
  CONSTRAINT fk_bids_crop
    FOREIGN KEY (crop_id) REFERENCES crops (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_bids_dealer
    FOREIGN KEY (dealer_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Completed / Scheduled Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id BIGINT UNSIGNED NOT NULL,
  bid_id BIGINT UNSIGNED NOT NULL,
  farmer_id BIGINT UNSIGNED NOT NULL,
  dealer_id BIGINT UNSIGNED NOT NULL,
  final_amount DECIMAL(12, 2) NOT NULL,
  pickup_date DATE NOT NULL,
  status ENUM('scheduled', 'picked_up', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
  completed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tx_crop (crop_id),
  UNIQUE KEY uq_tx_bid (bid_id),
  CONSTRAINT fk_tx_crop FOREIGN KEY (crop_id) REFERENCES crops (id) ON DELETE CASCADE,
  CONSTRAINT fk_tx_bid FOREIGN KEY (bid_id) REFERENCES bids (id) ON DELETE CASCADE,
  CONSTRAINT fk_tx_farmer FOREIGN KEY (farmer_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_tx_dealer FOREIGN KEY (dealer_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Dealer / Transaction Reviews & Ratings
CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  transaction_id BIGINT UNSIGNED NULL,
  reviewer_id BIGINT UNSIGNED NOT NULL,
  target_user_id BIGINT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NULL,
  helpful_count INT UNSIGNED NOT NULL DEFAULT 0,
  verified TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_target (target_user_id),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_tx FOREIGN KEY (transaction_id) REFERENCES transactions (id) ON DELETE SET NULL,
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_target FOREIGN KEY (target_user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Farmer <-> Dealer Chat Messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id BIGINT UNSIGNED NULL,
  sender_id BIGINT UNSIGNED NOT NULL,
  receiver_id BIGINT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  read_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_chat_pair (sender_id, receiver_id),
  CONSTRAINT fk_chat_crop FOREIGN KEY (crop_id) REFERENCES crops (id) ON DELETE SET NULL,
  CONSTRAINT fk_chat_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_receiver FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. In-App Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  type ENUM('bid', 'accepted', 'pickup', 'message') NOT NULL DEFAULT 'bid',
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notif_user (user_id, is_read),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Admin Moderation Reports
CREATE TABLE IF NOT EXISTS reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reporter_id BIGINT UNSIGNED NOT NULL,
  reported_user_id BIGINT UNSIGNED NULL,
  reason TEXT NOT NULL,
  status ENUM('pending', 'investigating', 'resolved') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reports_status (status),
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_reports_target FOREIGN KEY (reported_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 12. Market Price Trends (for AI Market Insights)
CREATE TABLE IF NOT EXISTS market_prices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_name VARCHAR(80) NOT NULL,
  day_label VARCHAR(16) NOT NULL,
  price_per_kg DECIMAL(8, 2) NOT NULL,
  demand_change_pct DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  recorded_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_market_crop (crop_name)
) ENGINE=InnoDB;
