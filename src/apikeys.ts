import type { HttpClient } from "@lyeve-labs/client";
import type { APIKey, CreateAPIKeyResponse } from "@lyeve-labs/client";
import { type Confirmation, confirmationFields } from "./confirmation.js";
import { getList } from "./envelope.js";

export async function listAPIKeys(client: HttpClient): Promise<APIKey[]> {
  // The engine answers with a paginated envelope, not a bare array. Typing this
  // as APIKey[] made every caller crash on .map/.length.
  return getList<APIKey>(client, "/api/admin/api-keys");
}

/**
 * POST /api/admin/api-keys: creates a key. `raw_key` is in this answer alone.
 *
 * The engine asks the person at the session to confirm, and `confirmation`
 * is the answer. An API key or an admin token cannot make this call, because
 * no person is there to answer.
 */
export async function createAPIKey(
  input: {
    name: string;
    roles: string[];
    schemas: string[];
    expires_at?: string | null;
  },
  client: HttpClient,
  confirmation?: Confirmation,
): Promise<CreateAPIKeyResponse> {
  return client.post<CreateAPIKeyResponse>("/api/admin/api-keys", {
    ...input,
    ...confirmationFields(confirmation, "password"),
  });
}

export async function revokeAPIKey(
  id: string,
  client: HttpClient,
): Promise<void> {
  return client.post<void>(
    `/api/admin/api-keys/${encodeURIComponent(id)}/revoke`,
    {},
  );
}

export async function deleteAPIKey(
  id: string,
  client: HttpClient,
): Promise<void> {
  return client.delete<void>(`/api/admin/api-keys/${encodeURIComponent(id)}`);
}
