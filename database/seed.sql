-- AgriBid Seed Data for MySQL 8.0
USE agribid;

-- Clear existing seed rows cleanly if re-running
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE market_prices;
TRUNCATE TABLE reports;
TRUNCATE TABLE notifications;
TRUNCATE TABLE chat_messages;
TRUNCATE TABLE reviews;
TRUNCATE TABLE transactions;
TRUNCATE TABLE bids;
TRUNCATE TABLE crop_images;
TRUNCATE TABLE crops;
TRUNCATE TABLE otp_codes;
TRUNCATE TABLE user_main_crops;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- Users (Farmers: 1-3, Dealers: 4-6, Admin: 7)
-- Demo password for all seeded accounts: "password123" (hashed or plaintext fallback supported in dev API)
INSERT INTO users (id, name, mobile, password_hash, role, farm_location, verified, rating, total_purchases, trust_score, language) VALUES
(1, 'Rajesh Kumar', '9876543210', 'password123', 'farmer', 'Madurai, Tamil Nadu', 1, 4.50, 0, 90, 'en'),
(2, 'Lakshmi Devi', '9876543211', 'password123', 'farmer', 'Coimbatore, Tamil Nadu', 1, 4.80, 0, 94, 'ta'),
(3, 'Murugan', '9876543212', 'password123', 'farmer', 'Salem, Tamil Nadu', 1, 4.40, 0, 86, 'ta'),
(4, 'Sri Lakshmi Traders', '9876500001', 'password123', 'dealer', 'Madurai, Tamil Nadu', 1, 4.50, 127, 85, 'en'),
(5, 'Green Valley Trading', '9876500002', 'password123', 'dealer', 'Chennai, Tamil Nadu', 1, 4.80, 203, 92, 'en'),
(6, 'Tamil Nadu Rice Mills', '9876500003', 'password123', 'dealer', 'Coimbatore, Tamil Nadu', 1, 4.70, 156, 88, 'en'),
(7, 'Platform Admin', '9000000001', 'admin123', 'admin', 'Chennai, Tamil Nadu', 1, 5.00, 0, 100, 'en');

INSERT INTO user_main_crops (user_id, crop_name) VALUES
(1, 'Wheat'),
(1, 'Rice'),
(2, 'Rice'),
(3, 'Tomatoes');

-- Crops
INSERT INTO crops (id, farmer_id, name, category, quantity, unit, quality_grade, quality_score, estimated_price, min_price, location, status, bidding_ends_at) VALUES
(1, 1, 'Wheat', 'Grain', 500, 'kg', 'A', 92, 25000.00, 23000.00, 'Madurai, Tamil Nadu', 'live', DATE_ADD(NOW(), INTERVAL 1 DAY)),
(2, 2, 'Rice', 'Grain', 1000, 'kg', 'A+', 95, 35000.00, 32000.00, 'Coimbatore, Tamil Nadu', 'live', DATE_ADD(NOW(), INTERVAL 2 DAY)),
(3, 3, 'Tomatoes', 'Vegetable', 200, 'kg', 'B+', 78, 8000.00, 7000.00, 'Salem, Tamil Nadu', 'live', DATE_ADD(NOW(), INTERVAL 1 DAY));

INSERT INTO crop_images (crop_id, image_url, display_order) VALUES
(1, 'https://images.unsplash.com/photo-1560340325-e71cad0e133a?q=80&w=1080', 0),
(2, 'https://images.unsplash.com/photo-1728895604559-a4e16081504e?q=80&w=1080', 0),
(3, 'https://images.unsplash.com/photo-1582284540020-8acbe03f4924?q=80&w=1080', 0);

-- Bids
INSERT INTO bids (id, crop_id, dealer_id, amount, pickup_date, status) VALUES
(1, 1, 4, 24500.00, '2026-12-18', 'pending'),
(2, 1, 5, 25200.00, '2026-12-19', 'pending'),
(3, 2, 6, 34000.00, '2026-12-20', 'pending');

-- Reviews
INSERT INTO reviews (reviewer_id, target_user_id, rating, comment, helpful_count, verified) VALUES
(1, 4, 5, 'Excellent dealer! Payment was on time and pickup was smooth.', 4, 1),
(2, 4, 4, 'Good experience overall. Fair pricing and professional service.', 2, 1),
(3, 5, 5, 'Very trustworthy dealer. Highly recommended!', 7, 1);

-- Chat Messages
INSERT INTO chat_messages (crop_id, sender_id, receiver_id, body) VALUES
(1, 5, 1, 'Hello! I am interested in your Wheat listing. Is it still available?'),
(1, 1, 5, 'Yes, it is still available. Would you like to place a bid?'),
(1, 5, 1, 'Great! Can I schedule a pickup for next Tuesday?'),
(1, 1, 5, 'Tuesday works perfectly. Morning or afternoon?');

-- Notifications
INSERT INTO notifications (user_id, type, title, message, is_read) VALUES
(1, 'bid', 'New Bid Received', 'Green Valley Trading placed a bid of ₹25,200 on your Wheat', 0),
(1, 'bid', 'Highest Bid Updated', 'Your Rice listing now has 1 bid. Highest: ₹34,000', 0),
(4, 'accepted', 'Deal Accepted', 'Farmer accepted your bid of ₹18,500 for Cotton', 1),
(1, 'pickup', 'Pickup Reminder', 'Pickup scheduled for tomorrow at 10:00 AM', 1);

-- Market Prices
INSERT INTO market_prices (crop_name, day_label, price_per_kg, demand_change_pct, recorded_order) VALUES
('Wheat', 'Mon', 48.00, 15.00, 1),
('Wheat', 'Tue', 50.00, 15.00, 2),
('Wheat', 'Wed', 52.00, 15.00, 3),
('Wheat', 'Thu', 49.00, 15.00, 4),
('Wheat', 'Fri', 53.00, 15.00, 5),
('Wheat', 'Sat', 55.00, 15.00, 6),
('Rice', 'Mon', 62.00, 12.00, 1),
('Rice', 'Tue', 64.00, 12.00, 2),
('Rice', 'Wed', 63.00, 12.00, 3),
('Rice', 'Thu', 65.00, 12.00, 4),
('Rice', 'Fri', 68.00, 12.00, 5),
('Rice', 'Sat', 70.00, 12.00, 6),
('Cotton', 'Mon', 42.00, -4.00, 1),
('Cotton', 'Tue', 43.00, -4.00, 2),
('Cotton', 'Wed', 45.00, -4.00, 3),
('Cotton', 'Thu', 44.00, -4.00, 4),
('Cotton', 'Fri', 46.00, -4.00, 5),
('Cotton', 'Sat', 48.00, -4.00, 6);
