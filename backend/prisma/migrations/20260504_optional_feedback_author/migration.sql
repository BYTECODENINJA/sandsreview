ALTER TABLE `Feedback` DROP FOREIGN KEY `Feedback_authorId_fkey`;

ALTER TABLE `Feedback`
  MODIFY COLUMN `authorId` VARCHAR(191) NULL;

ALTER TABLE `Feedback` ADD CONSTRAINT `Feedback_authorId_fkey`
  FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
