-- Add 'user' role to UserRole enum
ALTER TABLE `User` MODIFY `role` ENUM('user', 'officer', 'admin') NOT NULL;

-- Update any existing 'officer' registrations if needed
-- Note: If you want to preserve existing users, comment out the line below
-- UPDATE `User` SET `role` = 'user' WHERE `role` = 'officer';
