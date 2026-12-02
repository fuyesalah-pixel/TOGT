-- GroupInquiry: leads captured by the togtrading.com umbrella website.
-- Content for the umbrella site is stored in the existing SiteSetting table
-- under the key "GROUP_SITE_CONTENT" (no schema change required).
CREATE TABLE "GroupInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "division" TEXT,
    "message" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'togttrading.com',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GroupInquiry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "GroupInquiry_status_createdAt_idx" ON "GroupInquiry"("status", "createdAt");
