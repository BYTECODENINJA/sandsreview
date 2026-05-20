-- AlterTable
ALTER TABLE `Contact`
    ADD COLUMN `firstName` VARCHAR(191) NOT NULL,
    ADD COLUMN `lastName` VARCHAR(191) NOT NULL,
    ADD COLUMN `subject` VARCHAR(191) NOT NULL;


-- AlterTable
ALTER TABLE `Feedback`
    ADD COLUMN `authorName` VARCHAR(191) NOT NULL,
    ADD COLUMN `authorRole` VARCHAR(191) NOT NULL;
