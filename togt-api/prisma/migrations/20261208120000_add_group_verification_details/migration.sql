-- AlterTable
ALTER TABLE "Group" ADD COLUMN "verificationMessage" TEXT,
ADD COLUMN "verificationPhones" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "verificationEmail" TEXT,
ADD COLUMN "emergencyContacts" JSONB;
