-- Align operational statuses with the PRD vocabulary while preserving existing rows.
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'DRAFT';
ALTER TYPE "ProjectStatus" ADD VALUE IF NOT EXISTS 'IN_PROGRESS';
ALTER TYPE "IssueStatus" ADD VALUE IF NOT EXISTS 'CANCELLED';

UPDATE "Project"
SET "status" = 'IN_PROGRESS'
WHERE "status" = 'ACTIVE';

ALTER TABLE "Project" ALTER COLUMN "status" SET DEFAULT 'DRAFT';

UPDATE "Issue"
SET "status" = 'RESOLVED'
WHERE "status" = 'CLOSED';

-- Stage progress and blocking metadata.
ALTER TABLE "Stage" ADD COLUMN "progress" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Stage" ADD COLUMN "blockReason" TEXT;

UPDATE "Stage"
SET "progress" = CASE
  WHEN "status" = 'COMPLETED' THEN 100
  WHEN "status" = 'IN_PROGRESS' THEN 50
  ELSE 0
END;

-- Tenant-scoped joins.
ALTER TABLE "ProjectMember" ADD COLUMN "tenantId" TEXT;
UPDATE "ProjectMember" pm
SET "tenantId" = p."tenantId"
FROM "Project" p
WHERE pm."projectId" = p."id";
ALTER TABLE "ProjectMember" ALTER COLUMN "tenantId" SET NOT NULL;

ALTER TABLE "ClientProjectAccess" ADD COLUMN "tenantId" TEXT;
UPDATE "ClientProjectAccess" cpa
SET "tenantId" = p."tenantId"
FROM "Project" p
WHERE cpa."projectId" = p."id";
ALTER TABLE "ClientProjectAccess" ALTER COLUMN "tenantId" SET NOT NULL;

ALTER TABLE "StageChecklistItem" ADD COLUMN "tenantId" TEXT;
UPDATE "StageChecklistItem" sci
SET "tenantId" = s."tenantId"
FROM "Stage" s
WHERE sci."stageId" = s."id";
ALTER TABLE "StageChecklistItem" ALTER COLUMN "tenantId" SET NOT NULL;

-- Issue blocking and optional stage relationship.
ALTER TABLE "Issue" ADD COLUMN "stageId" TEXT;
ALTER TABLE "Issue" ADD COLUMN "blocking" BOOLEAN NOT NULL DEFAULT false;

-- Indexes for tenant-safe access.
CREATE INDEX "ProjectMember_tenantId_idx" ON "ProjectMember"("tenantId");
CREATE INDEX "ProjectMember_tenantId_projectId_idx" ON "ProjectMember"("tenantId", "projectId");
CREATE INDEX "ProjectMember_tenantId_userId_idx" ON "ProjectMember"("tenantId", "userId");

CREATE INDEX "ClientProjectAccess_tenantId_idx" ON "ClientProjectAccess"("tenantId");
CREATE INDEX "ClientProjectAccess_tenantId_projectId_idx" ON "ClientProjectAccess"("tenantId", "projectId");
CREATE INDEX "ClientProjectAccess_tenantId_clientProfileId_idx" ON "ClientProjectAccess"("tenantId", "clientProfileId");

CREATE INDEX "StageChecklistItem_tenantId_idx" ON "StageChecklistItem"("tenantId");
CREATE INDEX "StageChecklistItem_tenantId_stageId_idx" ON "StageChecklistItem"("tenantId", "stageId");

CREATE INDEX "Issue_stageId_idx" ON "Issue"("stageId");
CREATE INDEX "Issue_tenantId_projectId_idx" ON "Issue"("tenantId", "projectId");
CREATE INDEX "Issue_tenantId_stageId_idx" ON "Issue"("tenantId", "stageId");

-- Foreign keys for tenant-scoped joins and optional stage issues.
ALTER TABLE "ProjectMember"
ADD CONSTRAINT "ProjectMember_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ClientProjectAccess"
ADD CONSTRAINT "ClientProjectAccess_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StageChecklistItem"
ADD CONSTRAINT "StageChecklistItem_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Issue"
ADD CONSTRAINT "Issue_stageId_fkey"
FOREIGN KEY ("stageId") REFERENCES "Stage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
