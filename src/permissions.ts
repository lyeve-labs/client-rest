import type { HttpClient } from "@lyeve-labs/client";
import type { Permission } from "@lyeve-labs/client";

/** A permission rule with the condition on the rows it reaches. */
export interface PermissionRule extends Permission {
  /**
   * A staff role's rule for one content type takes `"_owner": ["@me"]` for the
   * entries the caller owns, one belongs_to field with `["@parent"]` for the
   * entries whose parent the caller reaches, or both for either. A rule for the
   * `@anonymous` role lists the values each named field may hold.
   *
   * On a save, null removes the condition. Leaving the key out of a staff
   * role's rule is refused with 422 while the stored rule has a condition.
   */
  row_condition?: Record<string, string[]> | null;
}

export async function listPermissions(
  client: HttpClient,
): Promise<PermissionRule[]> {
  return client.get<PermissionRule[]>("/api/admin/permissions");
}

export async function upsertPermission(
  data: {
    role: string;
    schema_name: string;
    actions: string[];
    field_mask: string[];
    row_condition?: PermissionRule["row_condition"];
  },
  client: HttpClient,
): Promise<PermissionRule> {
  return client.post<PermissionRule>("/api/admin/permissions", data);
}

export async function deletePermission(
  id: string,
  client: HttpClient,
): Promise<void> {
  return client.delete<void>(
    `/api/admin/permissions/${encodeURIComponent(id)}`,
  );
}
