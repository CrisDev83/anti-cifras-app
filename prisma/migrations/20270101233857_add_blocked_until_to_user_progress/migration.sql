-- AlterTable
ALTER TABLE "UserProgress" ADD COLUMN     "blockedUntil" TIMESTAMP(3),
ALTER COLUMN "hearts" SET DEFAULT 3;
