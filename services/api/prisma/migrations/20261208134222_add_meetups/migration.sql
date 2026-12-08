-- CreateEnum
CREATE TYPE "MeetupActivity" AS ENUM ('COFFEE', 'WALK', 'BOARD_GAMES', 'BOOKS', 'GAMING', 'FOOD', 'OTHER');

-- CreateEnum
CREATE TYPE "MeetupStatus" AS ENUM ('SCHEDULED', 'CANCELLED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "RsvpStatus" AS ENUM ('GOING', 'NOT_GOING');

-- CreateTable
CREATE TABLE "meetups" (
    "id" UUID NOT NULL,
    "podId" UUID NOT NULL,
    "createdById" UUID NOT NULL,
    "activity" "MeetupActivity" NOT NULL,
    "venueName" VARCHAR(100) NOT NULL,
    "venueArea" VARCHAR(80) NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "durationMinutes" INTEGER NOT NULL DEFAULT 60,
    "status" "MeetupStatus" NOT NULL DEFAULT 'SCHEDULED',
    "note" VARCHAR(280),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meetups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meetup_rsvps" (
    "id" UUID NOT NULL,
    "meetupId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "status" "RsvpStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meetup_rsvps_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "meetups_podId_startsAt_idx" ON "meetups"("podId", "startsAt");

-- CreateIndex
CREATE INDEX "meetups_status_startsAt_idx" ON "meetups"("status", "startsAt");

-- CreateIndex
CREATE INDEX "meetup_rsvps_userId_idx" ON "meetup_rsvps"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "meetup_rsvps_meetupId_userId_key" ON "meetup_rsvps"("meetupId", "userId");

-- AddForeignKey
ALTER TABLE "meetups" ADD CONSTRAINT "meetups_podId_fkey" FOREIGN KEY ("podId") REFERENCES "pods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetups" ADD CONSTRAINT "meetups_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetup_rsvps" ADD CONSTRAINT "meetup_rsvps_meetupId_fkey" FOREIGN KEY ("meetupId") REFERENCES "meetups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetup_rsvps" ADD CONSTRAINT "meetup_rsvps_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
