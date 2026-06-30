"use server";

import { revalidatePath } from "next/cache";

import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";
import { updateProjectSchema } from "@/lib/validations/project-schemas";

import { updateProject } from "../repository/project-repository";

export type UpdateProjectResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string };
};

/**
 * Server Action: update an existing project.
 *
 * Requires admin permission.
 * Accepts (prevState, formData) signature for useActionState.
 *
 * Supports both FormData (legacy) and JSON payload (new).
 */
export async function updateProjectAction(
  _prevState: UpdateProjectResult,
  formData: FormData,
): Promise<UpdateProjectResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const raw = Object.fromEntries(formData.entries());
    const projectId = raw.projectId as string;

    if (!projectId) {
      return { error: { _form: ["ID do projeto é obrigatório."] } };
    }

    const parsed = updateProjectSchema.safeParse(raw);

    if (!parsed.success) {
      return { error: parsed.error.flatten().fieldErrors };
    }

    const project = await updateProject(ctx, projectId, parsed.data);

    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { data: { id: project.id } };
  } catch (e) {
    console.error("updateProjectAction failed:", e);
    return { error: { _form: [(e as Error).message] } };
  }
}
