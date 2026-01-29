-- Migration script to update avatar_url column for existing databases
-- This allows storing base64 encoded images (which can be very long)

USE sunny_db;

-- Modify the avatar_url column to LONGTEXT
ALTER TABLE users MODIFY COLUMN avatar_url LONGTEXT;

-- Verify the change
DESCRIBE users;
