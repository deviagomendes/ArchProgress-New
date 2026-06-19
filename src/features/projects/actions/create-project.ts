"use server";

import { revalidatePath } from "next/cache";

import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";
import { createProjectSchema } from "@/lib/validations/project-schemas";

import { createProject } from "../repository/project-repository";

export type CreateProjectResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string };
};

/**
 * Server Action: create a new project.
 *
 * Requires admin permission.
 * Accepts (prevState, formData) signature for useActionState.
 */
export async function createProjectAction(
  _prevState: CreateProjectResult,
  formData: FormData,
): Promise<CreateProjectResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const raw = Object.fromEntries(formData.entries());
    const parsed = createProjectSchema.safeParse(raw);

    if (!parsed.success) {
      return { error: parsed.error.flatten().fieldErrors };
    }

    const project = await createProject(ctx, parsed.data);

    revalidatePath("/dashboard/projects");
    return { data: { id: project.id } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
