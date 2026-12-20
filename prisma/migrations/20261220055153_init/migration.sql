-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'PLAYER',
    "isTest" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Program" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sport" TEXT NOT NULL DEFAULT 'baseball',
    "school" TEXT NOT NULL,
    "association" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "region" TEXT,
    "conference" TEXT,
    "conferenceSlug" TEXT,
    "city" TEXT,
    "state" TEXT,
    "website" TEXT,
    "athleticsUrl" TEXT,
    "logoUrl" TEXT,
    "nickname" TEXT,
    "athleticsPhone" TEXT,
    "headCoachName" TEXT,
    "headCoachTitle" TEXT,
    "headCoachEmail" TEXT,
    "headCoachPhone" TEXT,
    "coachSourceUrl" TEXT,
    "coachCheckedAt" TIMESTAMP(3),
    "sourceNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Program_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Player" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "userId" TEXT,
    "sport" TEXT NOT NULL DEFAULT 'baseball',
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "photo" BYTEA,
    "photoType" TEXT,
    "photoUpdatedAt" TIMESTAMP(3),
    "programId" TEXT,
    "schoolName" TEXT,
    "primaryPosition" TEXT NOT NULL,
    "positions" TEXT[],
    "bats" TEXT,
    "throws" TEXT,
    "heightIn" INTEGER,
    "weightLb" INTEGER,
    "classYear" TEXT,
    "gradYear" INTEGER,
    "transferTerm" TEXT,
    "eligibility" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "committedTo" TEXT,
    "hometown" TEXT,
    "homeState" TEXT,
    "highSchool" TEXT,
    "measurables" JSONB NOT NULL DEFAULT '{}',
    "stats" JSONB NOT NULL DEFAULT '{}',
    "statsSeason" TEXT,
    "videos" TEXT[],
    "gpa" DOUBLE PRECISION,
    "units" INTEGER,
    "major" TEXT,
    "academicNotes" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "twitter" TEXT,
    "bio" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "views" INTEGER NOT NULL DEFAULT 0,
    "isTest" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Player_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoachProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "school" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "title" TEXT,
    "phone" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CoachProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shortlist" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Shortlist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Program_slug_key" ON "Program"("slug");

-- CreateIndex
CREATE INDEX "Program_sport_state_idx" ON "Program"("sport", "state");

-- CreateIndex
CREATE INDEX "Program_sport_division_idx" ON "Program"("sport", "division");

-- CreateIndex
CREATE INDEX "Program_conferenceSlug_idx" ON "Program"("conferenceSlug");

-- CreateIndex
CREATE UNIQUE INDEX "Player_slug_key" ON "Player"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Player_userId_key" ON "Player"("userId");

-- CreateIndex
CREATE INDEX "Player_sport_published_idx" ON "Player"("sport", "published");

-- CreateIndex
CREATE INDEX "Player_primaryPosition_idx" ON "Player"("primaryPosition");

-- CreateIndex
CREATE INDEX "Player_gradYear_idx" ON "Player"("gradYear");

-- CreateIndex
CREATE UNIQUE INDEX "CoachProfile_userId_key" ON "CoachProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Shortlist_userId_playerId_key" ON "Shortlist"("userId", "playerId");

-- AddForeignKey
ALTER TABLE "Player" ADD CONSTRAINT "Player_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Player" ADD CONSTRAINT "Player_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoachProfile" ADD CONSTRAINT "CoachProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shortlist" ADD CONSTRAINT "Shortlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shortlist" ADD CONSTRAINT "Shortlist_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE;
