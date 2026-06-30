-- Invitation lifecycle for MVP onboarding.
CREATE TYPE "InvitationType" AS ENUM ('INTERNAL', 'CLIENT');
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED');

ALTER TABLE "Invitation" ADD COLUMN "type" "InvitationType" NOT NULL DEFAULT 'INTERNAL';
ALTER TABLE "Invitation" ADD COLUMN "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "Invitation" ADD COLUMN "acceptedAt" TIMESTAMP(3);
ALTER TABLE "Invitation" ADD COLUMN "revokedAt" TIMESTAMP(3);
ALTER TABLE "Invitation" ADD COLUMN "acceptedBy" TEXT;
ALTER TABLE "Invitation" ADD COLUMN "invitedBy" TEXT;

UPDATE "Invitation"
SET "status" = CASE WHEN "accepted" = true THEN 'ACCEPTED'::"InvitationStatus" ELSE 'PENDING'::"InvitationStatus" END,
    "acceptedAt" = CASE WHEN "accepted" = true THEN "updatedAt" ELSE NULL END;

ALTER TABLE "Invitation" DROP COLUMN "accepted";

CREATE INDEX "Invitation_type_idx" ON "Invitation"("type");
CREATE INDEX "Invitation_status_idx" ON "Invitation"("status");

-- Client profiles can exist before a Better Auth credential is created.
ALTER TABLE "ClientProfile" ADD COLUMN "name" TEXT;
ALTER TABLE "ClientProfile" ADD COLUMN "email" TEXT;

UPDATE "ClientProfile" cp
SET "name" = u."name",
    "email" = u."email"
FROM "User" u
WHERE cp."userId" = u."id";

UPDATE "ClientProfile"
SET "email" = concat('missing-email-', "id", '@archprogress.local')
WHERE "email" IS NULL;

ALTER TABLE "ClientProfile" ALTER COLUMN "email" SET NOT NULL;

ALTER TABLE "ClientProfile" DROP CONSTRAINT "ClientProfile_userId_fkey";
ALTER TABLE "ClientProfile" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "ClientProfile"
ADD CONSTRAINT "ClientProfile_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE UNIQUE INDEX "ClientProfile_tenantId_email_key" ON "ClientProfile"("tenantId", "email");
CREATE INDEX "ClientProfile_email_idx" ON "ClientProfile"("email");
