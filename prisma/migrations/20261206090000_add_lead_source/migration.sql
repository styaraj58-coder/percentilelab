-- Where a student or enquiry first came from (search, Instagram, a campaign tag...).
-- All columns are optional, so existing rows and the running site are unaffected.

-- AlterTable
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "leadSource" TEXT,
ADD COLUMN IF NOT EXISTS "leadMedium" TEXT,
ADD COLUMN IF NOT EXISTS "referrerHost" TEXT,
ADD COLUMN IF NOT EXISTS "landingPage" TEXT,
ADD COLUMN IF NOT EXISTS "utmCampaign" TEXT;

-- AlterTable
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "leadSource" TEXT,
ADD COLUMN IF NOT EXISTS "leadMedium" TEXT,
ADD COLUMN IF NOT EXISTS "referrerHost" TEXT,
ADD COLUMN IF NOT EXISTS "landingPage" TEXT,
ADD COLUMN IF NOT EXISTS "utmCampaign" TEXT;
