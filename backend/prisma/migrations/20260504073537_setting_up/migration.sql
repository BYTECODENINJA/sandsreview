-- AlterTable
ALTER TABLE `Contact` ALTER COLUMN `firstName` DROP DEFAULT,
    ALTER COLUMN `lastName` DROP DEFAULT,
    ALTER COLUMN `subject` DROP DEFAULT;

-- AlterTable
ALTER TABLE `Feedback` ALTER COLUMN `authorName` DROP DEFAULT,
    ALTER COLUMN `authorRole` DROP DEFAULT;
