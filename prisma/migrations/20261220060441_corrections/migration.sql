-- CreateTable
CREATE TABLE "Correction" (
    "id" TEXT NOT NULL,
    "programId" TEXT,
    "playerId" TEXT,
    "message" TEXT NOT NULL,
    "contact" TEXT,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "isTest" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Correction_pkey" PRIMARY KEY ("id")
);
