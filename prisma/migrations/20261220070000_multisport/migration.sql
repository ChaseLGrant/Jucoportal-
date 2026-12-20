-- Multi-sport: programs are (school, sport) rows grouped by schoolSlug; coaches pick a sport.
ALTER TABLE "Program" ADD COLUMN "schoolSlug" TEXT;
UPDATE "Program" SET "schoolSlug" = "slug" WHERE "schoolSlug" IS NULL;
ALTER TABLE "Program" ALTER COLUMN "schoolSlug" SET NOT NULL;
CREATE UNIQUE INDEX "Program_schoolSlug_sport_key" ON "Program"("schoolSlug", "sport");
ALTER TABLE "CoachProfile" ADD COLUMN "sport" TEXT NOT NULL DEFAULT 'baseball';
