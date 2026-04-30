-- Remove 'user' role from UserRole enum (admin-only system)
-- Only 'officer' and 'admin' roles remain
ALTER TABLE `User` MODIFY `role` ENUM('officer', 'admin') NOT NULL;

-- Note: Any existing 'user' role accounts will prevent this migration from running
-- If needed, delete existing user records first:
-- DELETE FROM `User` WHERE `role` = 'user';
