-- Active: 1759596195285@@127.0.0.1@3306@facebook_db
CREATE DATABASE facebook_db;


CREATE TABLE users(
    id INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    bio TEXT,
    profile_picture_url VARCHAR(255) DEFAULT NULL,
    cover_picture_url VARCHAR(255) DEFAULT NULL,
    date_of_birth DATE,
    location VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP NULL,
    privacy_settings ENUM('public', 'private', 'friends_only') DEFAULT 'public',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

);

CREATE TABLE posts(
    id INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY,
    post_content TEXT,
    post_type ENUM('text', 'image', 'video', 'poll', 'shared') DEFAULT 'text',
    post_status ENUM('published', 'draft', 'archived', 'hidden') DEFAULT 'published',
    is_commentable BOOLEAN DEFAULT TRUE,
    like_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    share_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE

);

CREATE TABLE comments(
    id INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY,
    comment_content VARCHAR(255),
    like_count INTEGER DEFAULT 0,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

CREATE TABLE reactions(
    id INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY,
    reaction_type ENUM('like', 'love', 'laugh', 'wow', 'sad', 'angry') DEFAULT 'like',
    post_id INTEGER NULL,
    comment_id INTEGER NULL,
    user_id INTEGER NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES comments (id) ON DELETE CASCADE
);

CREATE TABLE subscriptions(
    id INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY,
    start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    subscription_type ENUM('basic', 'premium', 'pro') DEFAULT 'basic',
    subscription_status ENUM('active', 'canceled', 'expired', 'pending') DEFAULT 'active',
    end_date DATETIME NULL,
    user_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE medias(
    id INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY,
    post_id INTEGER,
    user_id INTEGER NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    media_type ENUM('image', 'video', 'gif', 'audio'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE

);

CREATE TABLE user_relationships(
    user_id INTEGER NOT NULL,
    follower_id INTEGER NOT NULL,
    relationship_type ENUM('follow', 'block', 'mute') DEFAULT 'follow',
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'accepted',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, follower_id, relationship_type),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (follower_id) REFERENCES users (id) ON DELETE CASCADE

);



-- Inserting users
INSERT INTO users (username, email, password_hash, bio, date_of_birth, location, is_verified) VALUES
('emma.wilson', 'emma.wilson@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Travel enthusiast and photographer ✈️📸 | Exploring the world one click at a time', '1993-04-12', 'New York, USA', TRUE),
('alex.chen', 'alex.chen@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Fullstack developer | Tech lover | Coffee addict ☕', '1991-09-08', 'San Francisco, USA', FALSE),
('sarah.johnson', 'sarah.johnson@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Professional chef | Food blogger | Recipe developer 🍳', '1989-12-15', 'Chicago, USA', TRUE),
('mike.rodriguez', 'mike.rodriguez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Professional photographer | Portrait and landscape specialist', '1988-07-22', 'Miami, USA', TRUE),
('lisa.anderson', 'lisa.anderson@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Architecture student | Art and design enthusiast 🎨', '1998-03-30', 'Boston, USA', FALSE),
('david.kim', 'david.kim@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Digital marketer | Content creator | Fitness enthusiast 💪', '1994-11-05', 'Los Angeles, USA', FALSE),
('jennifer.lopez', 'jennifer.lopez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Fashion blogger | Model | Traveler 🌍', '1992-06-18', 'London, UK', TRUE);

-- Inserting posts
INSERT INTO posts (post_content, post_type, user_id, like_count, comment_count, share_count) VALUES
('Beautiful sunrise hike this morning! Nature always has the best colors 🌅 #hiking #nature', 'text', 1, 23, 7, 4),
('Just deployed a new feature to production! The feeling of shipping code never gets old 🚀 #developer #coding', 'text', 2, 15, 8, 2),
('New recipe alert: Chocolate lava cake with vanilla ice cream! Who wants a slice? 🍫🍰', 'image', 3, 45, 18, 12),
('Golden hour portrait session today. The light was absolutely magical! ✨ #photography #portrait', 'image', 4, 38, 14, 6),
('Working on my latest architectural design project. Modern minimalism at its best! 🏢✏️', 'image', 5, 27, 11, 3),
('Share your favorite travel destination in the comments! Always looking for new places to explore 🌎', 'text', 1, 19, 24, 5),
('Morning workout complete! Nothing better than starting the day with energy 💪 #fitness #motivation', 'text', 6, 32, 9, 7),
('Spring fashion trends 2024 - what are your favorites? 👗✨ #fashion #style', 'text', 7, 41, 16, 9),
('Behind the scenes at today photoshoot! So much fun working with this amazing team 📸', 'image', 7, 28, 12, 4);

-- Inserting comments
INSERT INTO comments (comment_content, post_id, user_id, like_count) VALUES
('Amazing view! Which trail is this?', 1, 3, 3),
('Looks delicious! Can you share the recipe?', 3, 1, 5),
('Great work! What tech stack did you use?', 2, 4, 2),
('The lighting is perfect in this shot!', 4, 5, 4),
('Love the clean lines in this design!', 5, 3, 2),
('Japan is my absolute favorite! The culture and food are incredible 🇯🇵', 6, 2, 1),
('Keep up the great work! Inspiring me to hit the gym 💪', 7, 1, 2),
('Those pastel colors are everything this season!', 8, 5, 3),
('You always find the most beautiful locations for your shoots!', 9, 6, 1),
('The chocolate cake recipe is on my blog! Link in bio 🍰', 3, 3, 4);

-- Inserting reactions
INSERT INTO reactions (reaction_type, post_id, comment_id, user_id) VALUES
('love', 1, NULL, 2),
('wow', 1, NULL, 3),
('like', 3, NULL, 1),
('love', 3, NULL, 4),
('like', 3, NULL, 5),
('like', 4, NULL, 1),
('love', 4, NULL, 3),
('like', 2, NULL, 5),
('wow', 8, NULL, 2),
('like', 8, NULL, 4),
('like', NULL, 2, 3),
('love', NULL, 4, 1),
('like', NULL, 8, 7);

-- Inserting subscriptions
INSERT INTO subscriptions (subscription_type, subscription_status, user_id, end_date) VALUES
('premium', 'active', 1, '2024-12-31 23:59:59'),
('pro', 'active', 4, '2024-12-31 23:59:59'),
('pro', 'active', 7, '2024-12-31 23:59:59'),
('basic', 'active', 2, '2024-06-30 23:59:59'),
('premium', 'active', 3, '2024-09-30 23:59:59'),
('basic', 'active', 5, '2024-03-31 23:59:59'),
('basic', 'active', 6, '2024-03-31 23:59:59');

-- Inserting media
INSERT INTO medias (post_id, user_id, file_name, file_path, file_size, mime_type, media_type) VALUES
(3, 3, 'chocolate_lava_cake.jpg', '/uploads/images/chocolate_lava_cake.jpg', 2457896, 'image/jpeg', 'image'),
(4, 4, 'golden_hour_portrait.jpg', '/uploads/images/golden_hour_portrait.jpg', 3892154, 'image/jpeg', 'image'),
(5, 5, 'architectural_design.jpg', '/uploads/images/architectural_design.jpg', 1876543, 'image/jpeg', 'image'),
(9, 7, 'behind_scenes_photoshoot.jpg', '/uploads/images/behind_scenes_photoshoot.jpg', 2987654, 'image/jpeg', 'image'),
(4, 4, 'portrait_session_bts.mov', '/uploads/videos/portrait_session_bts.mov', 15678932, 'video/mp4', 'video');

-- Inserting user relationships
INSERT INTO user_relationships (user_id, follower_id, relationship_type, status) VALUES
(1, 2, 'follow', 'accepted'),
(1, 3, 'follow', 'accepted'),
(1, 4, 'follow', 'accepted'),
(1, 5, 'follow', 'accepted'),
(2, 1, 'follow', 'accepted'),
(2, 4, 'follow', 'accepted'),
(2, 6, 'follow', 'accepted'),
(3, 1, 'follow', 'accepted'),
(3, 5, 'follow', 'accepted'),
(3, 7, 'follow', 'accepted'),
(4, 1, 'follow', 'accepted'),
(4, 2, 'follow', 'accepted'),
(4, 3, 'follow', 'accepted'),
(4, 7, 'follow', 'accepted'),
(5, 1, 'follow', 'accepted'),
(5, 3, 'follow', 'accepted'),
(6, 1, 'follow', 'accepted'),
(6, 7, 'follow', 'accepted'),
(7, 1, 'follow', 'accepted'),
(7, 3, 'follow', 'accepted'),
(7, 4, 'follow', 'accepted'),
(7, 6, 'follow', 'accepted');