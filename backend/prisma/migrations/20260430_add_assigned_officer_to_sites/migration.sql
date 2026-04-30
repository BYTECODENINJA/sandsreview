-- Add assigned officer support to Site model
-- Allows automatic assignment of officers when creating/updating sites

ALTER TABLE `Site` ADD COLUMN `assignedOfficerId` VARCHAR(191);

-- Add foreign key relationship
ALTER TABLE `Site` ADD CONSTRAINT `Site_assignedOfficerId_fkey` 
  FOREIGN KEY (`assignedOfficerId`) 
  REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Add index for efficient queries
CREATE INDEX `Site_assignedOfficerId_idx` ON `Site`(`assignedOfficerId`);

-- Add phone and assignedLocation columns to User if not already present
-- (These might already exist from previous migrations)
ALTER TABLE `User` ADD COLUMN `phone` VARCHAR(20);
ALTER TABLE `User` ADD COLUMN  `assignedLocation` VARCHAR(255);
