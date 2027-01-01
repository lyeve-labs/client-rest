import type { HttpClient } from "@lyeve-labs/client";
import type { User } from "@lyeve-labs/client";
import { type Confirmation, confirmationFields } from "./confirmation.js";

export function getUsers(client: HttpClient): Promise<User[]> {
  return client.get<User[]>("/api/admin/users");
}

/**
 * POST /api/admin/users: creates an account that holds exactly `roles`.
 * `roles` is required and must name at least one role. The engine has no
 * default role and refuses an empty list with a 422 that names `roles`.
 *
 * The engine asks the person at the session to confirm an account that holds
 * super_admin, and `confirmation` is the answer. An API key or an admin token
 * cannot create one, because no person is there to answer.
 */
export function createUser(
  email: string,
  password: string,
  roles: string[],
  client: HttpClient,
  confirmation?: Confirmation,
): Promise<User> {
  return client.post<User>("/api/admin/users", {
    email,
    password,
    roles,
    ...confirmationFields(confirmation),
  });
}

/**
 * PUT /api/admin/users/{id}/roles: replaces the account's roles.
 *
 * The engine asks the person at the session to confirm a grant of super_admin
 * to an account that lacks it, and `confirmation` is the answer. An API key or
 * an admin token cannot grant it, because no person is there to answer.
 */
export function updateUserRoles(
  id: string,
  roles: string[],
  client: HttpClient,
  confirmation?: Confirmation,
): Promise<User> {
  return client.put<User>(`/api/admin/users/${encodeURIComponent(id)}/roles`, {
    roles,
    ...confirmationFields(confirmation),
  });
}

export function deleteUser(id: string, client: HttpClient): Promise<void> {
  return client.delete<void>(`/api/admin/users/${encodeURIComponent(id)}`);
}
