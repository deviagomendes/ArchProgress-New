-- AlterTable
ALTER TABLE "DiaryEntry" ADD COLUMN     "stageId" TEXT,
ADD COLUMN     "tag" TEXT,
ADD COLUMN     "visibility" "Visibility" NOT NULL DEFAULT 'INTERNAL';

-- AlterTable
ALTER TABLE "FileAsset" ADD COLUMN     "diaryEntryId" TEXT;

-- CreateIndex
CREATE INDEX "DiaryEntry_stageId_idx" ON "DiaryEntry"("stageId");

-- CreateIndex
CREATE INDEX "FileAsset_diaryEntryId_idx" ON "FileAsset"("diaryEntryId");

-- AddForeignKey
ALTER TABLE "DiaryEntry" ADD CONSTRAINT "DiaryEntry_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "Stage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FileAsset" ADD CONSTRAINT "FileAsset_diaryEntryId_fkey" FOREIGN KEY ("diaryEntryId") REFERENCES "DiaryEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
