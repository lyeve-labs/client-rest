import type { HttpClient } from "@lyeve-labs/client";
import type { OAuthProvider } from "@lyeve-labs/client";
import { type Confirmation, confirmationFields } from "./confirmation.js";
import { getList } from "./envelope.js";

export async function listOAuthProviders(
  client: HttpClient,
): Promise<OAuthProvider[]> {
  return getList<OAuthProvider>(client, "/api/admin/oauth-providers");
}

/**
 * POST /api/admin/oauth-providers: adds a provider people sign in with.
 *
 * An engine that asks the person at the session to confirm takes the answer
 * from `confirmation`. Engine 0.70 and older do not ask and refuse the field
 * with a 400, so leave it out there. An API key or an admin token cannot make
 * this call, because no person is there to answer.
 */
export async function createOAuthProvider(
  data: Omit<OAuthProvider, "id" | "created_at" | "updated_at"> & {
    client_secret: string;
  },
  client: HttpClient,
  confirmation?: Confirmation,
): Promise<OAuthProvider> {
  return client.post<OAuthProvider>("/api/admin/oauth-providers", {
    ...data,
    ...confirmationFields(confirmation),
  });
}

/**
 * PUT /api/admin/oauth-providers/{id}: changes a provider.
 *
 * An engine that asks the person at the session to confirm takes the answer
 * from `confirmation`. Engine 0.70 and older do not ask and refuse the field
 * with a 400, so leave it out there. An API key or an admin token cannot make
 * this call, because no person is there to answer.
 */
export async function updateOAuthProvider(
  id: string,
  data: Partial<OAuthProvider> & { client_secret?: string },
  client: HttpClient,
  confirmation?: Confirmation,
): Promise<OAuthProvider> {
  return client.put<OAuthProvider>(
    `/api/admin/oauth-providers/${encodeURIComponent(id)}`,
    { ...data, ...confirmationFields(confirmation) },
  );
}

export async function deleteOAuthProvider(
  id: string,
  client: HttpClient,
): Promise<void> {
  return client.delete<void>(
    `/api/admin/oauth-providers/${encodeURIComponent(id)}`,
  );
}
