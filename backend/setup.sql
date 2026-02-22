-- Quiz Auth System Database Setup Script
-- Run this in phpMyAdmin to create the database and tables

-- Create the database
CREATE DATABASE IF NOT EXISTS codeshark;
USE codeshark;

-- Create users table with last_login tracking
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  last_login TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- If you already have the table, run this to add the last_login column:
-- ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL;
-- ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Create index on username for faster lookups
CREATE INDEX idx_username ON users(username);

-- Create index on last_login for analytics
CREATE INDEX idx_last_login ON users(last_login);

-- Example query to see user login history:
-- SELECT id, username, role, last_login, created_at FROM users ORDER BY last_login DESC;
