-- CreateEnum
CREATE TYPE "ProjectType" AS ENUM ('RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'RENOVATION', 'INTERIOR_DESIGN', 'OTHER');

-- CreateTable
CREATE TABLE "Address" (
    "id" TEXT NOT NULL,
    "postalCode" TEXT,
    "street" TEXT,
    "number" TEXT,
    "complement" TEXT,
    "neighborhood" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT NOT NULL DEFAULT 'BR',
    "formattedAddress" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- Add new columns to Project (nullable initially for data migration)
ALTER TABLE "Project" ADD COLUMN "code" TEXT;
ALTER TABLE "Project" ADD COLUMN "projectType" "ProjectType";
ALTER TABLE "Project" ADD COLUMN "estimatedBudget" DECIMAL(12,2);
ALTER TABLE "Project" ADD COLUMN "actualCost" DECIMAL(12,2);
ALTER TABLE "Project" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'BRL';
ALTER TABLE "Project" ADD COLUMN "areaM2" DECIMAL(10,2);
ALTER TABLE "Project" ADD COLUMN "expectedEndDate" TIMESTAMP(3);
ALTER TABLE "Project" ADD COLUMN "actualEndDate" TIMESTAMP(3);
ALTER TABLE "Project" ADD COLUMN "addressId" TEXT;

-- Migrate legacy Project.address into Address table
INSERT INTO "Address" ("id", "formattedAddress", "tenantId", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, p."address", p."tenantId", NOW(), NOW()
FROM "Project" p
WHERE p."address" IS NOT NULL AND p."address" != '';

-- Update Project.addressId to point to the migrated Address
UPDATE "Project" p
SET "addressId" = a."id"
FROM "Address" a
WHERE a."formattedAddress" = p."address"
  AND a."tenantId" = p."tenantId"
  AND p."address" IS NOT NULL
  AND p."address" != '';

-- Map old Project.endDate to expectedEndDate
UPDATE "Project" SET "expectedEndDate" = "endDate" WHERE "endDate" IS NOT NULL;

-- Drop old columns
ALTER TABLE "Project" DROP COLUMN "address";
ALTER TABLE "Project" DROP COLUMN "endDate";

-- CreateIndex
CREATE INDEX "Address_tenantId_idx" ON "Address"("tenantId");

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");
CREATE INDEX "Project_addressId_idx" ON "Project"("addressId");
CREATE INDEX "Project_projectType_idx" ON "Project"("projectType");
CREATE INDEX "Project_code_idx" ON "Project"("code");

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Project" ADD CONSTRAINT "Project_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE SET NULL ON UPDATE CASCADE;
