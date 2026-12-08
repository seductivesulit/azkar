"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import {
  archiveResourceRecord,
  createResourceRecord,
  loadResourceRow,
  updateResourceRecord,
} from "@/lib/data/registry";
import { RESOURCE_PERMISSIONS } from "@/config/resources";
import { safeInternalPath } from "@/lib/domain/safe-navigation";

export interface CreateResourceState {
  error: string | null;
}

function collectValues(formData: FormData, ignored: string[]): Record<string, string | null> {
  const values: Record<string, string | null> = {};
  for (const [key, value] of formData.entries()) {
    if (ignored.includes(key)) continue;
    values[key] = typeof value === "string" ? value : null;
  }
  return values;
}

function assertPermission(
  role: string,
  resourceKey: string,
  action: "create" | "update" | "archive",
) {
  const permission = RESOURCE_PERMISSIONS[resourceKey]?.[action];
  if (!permission || !can(role, permission)) {
    throw new Error("You are not allowed to perform this action.");
  }
}

/**
 * Child records carry a reference to their parent (an NCR belongs to an
 * audit). The parent is re-read inside the caller's organisation before the
 * reference is written, so a forged identifier cannot attach a record to
 * another organisation's parent.
 */
async function resolveParentValues(
  formData: FormData,
  resourceKey: string,
  role: string,
  organizationId: string,
  userId: string,
): Promise<Record<string, string | null>> {
  const parentResourceKey = formData.get("parentResourceKey");
  const parentId = formData.get("parentId");
  const childFilterKey = formData.get("childFilterKey");

  if (!parentResourceKey && !parentId && !childFilterKey) return {};
  if (
    parentResourceKey !== "audits" ||
    childFilterKey !== "auditId" ||
    typeof parentId !== "string" ||
    !["auditChecklists", "ncrs"].includes(resourceKey) ||
    !can(role, "audits:view")
  )
    throw Error("Invalid parent relation");

  const parent = await loadResourceRow(
    String(parentResourceKey),
    String(parentId),
    organizationId,
    userId,
  );
  if (!parent) throw new Error("The parent record no longer exists.");

  return { [String(childFilterKey)]: String(parentId) };
}

export async function createResourceAction(
  _previousState: CreateResourceState,
  formData: FormData,
): Promise<CreateResourceState> {
  const { user, organizationId, role } = await requireUser();

  const resourceKey = String(formData.get("resourceKey") ?? "");
  const returnPath = safeInternalPath(String(formData.get("returnPath") ?? "/dashboard"));
  const values = collectValues(formData, [
    "resourceKey",
    "returnPath",
    "recordId",
    "parentResourceKey",
    "parentId",
    "childFilterKey",
  ]);

  try {
    assertPermission(role, resourceKey, "create");
    const extraValues = await resolveParentValues(
      formData,
      resourceKey,
      role,
      organizationId,
      user.id,
    );
    await createResourceRecord({
      resourceKey,
      organizationId,
      userId: user.id,
      values,
      extraValues,
    });
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "The record could not be created.",
    };
  }

  revalidatePath(returnPath);
  redirect(returnPath);
}

export async function updateResourceAction(
  _previousState: CreateResourceState,
  formData: FormData,
): Promise<CreateResourceState> {
  const { user, organizationId, role } = await requireUser();

  const resourceKey = String(formData.get("resourceKey") ?? "");
  const recordId = String(formData.get("recordId") ?? "");
  const returnPath = safeInternalPath(String(formData.get("returnPath") ?? "/dashboard"));
  const values = collectValues(formData, ["resourceKey", "returnPath", "recordId"]);

  try {
    assertPermission(role, resourceKey, "update");
    await updateResourceRecord({
      resourceKey,
      id: recordId,
      organizationId,
      userId: user.id,
      values,
    });
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "The record could not be updated.",
    };
  }

  revalidatePath(returnPath);
  redirect(returnPath);
}

export async function archiveResourceAction(formData: FormData): Promise<void> {
  const { user, organizationId, role } = await requireUser();

  const resourceKey = String(formData.get("resourceKey") ?? "");
  const recordId = String(formData.get("recordId") ?? "");
  const returnPath = safeInternalPath(String(formData.get("returnPath") ?? "/dashboard"));

  assertPermission(role, resourceKey, "archive");
  await archiveResourceRecord({
    resourceKey,
    id: recordId,
    organizationId,
    userId: user.id,
    values: {},
  });

  revalidatePath(returnPath);
  redirect(returnPath);
}
