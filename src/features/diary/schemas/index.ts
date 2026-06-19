import { Visibility } from "@prisma/client";
import { z } from "zod";

export const createDiaryEntrySchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  content: z.string().optional(),
  projectId: z.string().min(1, "O projeto é obrigatório."),
  stageId: z.string().optional().nullable(),
  visibility: z.nativeEnum(Visibility).default(Visibility.INTERNAL),
  tag: z.string().optional().nullable(),
  files: z
    .array(
      z.object({
        fileName: z.string(),
        originalName: z.string(),
        mimeType: z.string(),
        size: z.coerce.number(),
        blobUrl: z.string(),
        blobPath: z.string(),
      }),
    )
    .optional()
    .default([]),
});

export type CreateDiaryEntryInput = z.infer<typeof createDiaryEntrySchema>;
