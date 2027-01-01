/**
 * The answer a signed-in person gives when the engine asks who is at the
 * session before a sensitive change. An account with an authenticator app
 * answers with `mfa_code`, and one with no second factor answers with
 * `current_password`. Without an authenticator app, an account that has a
 * passkey or no password cannot confirm.
 *
 * A call left without one sends nothing extra, because an older engine
 * refuses a field it does not know. An engine that asks refuses that call
 * with a 403 that says which of the two it needs. Each code is accepted once.
 *
 * An API key or an admin token cannot give one, because no person is there
 * to answer.
 */
export interface Confirmation {
  /** The current code from the caller's authenticator app. */
  mfa_code?: string;
  /** The caller's own password, never that of an account the call changes. */
  current_password?: string;
}

/**
 * The body fields that carry the answer, none when the caller gave none. The
 * tenant and API key routes take the password as `password`, the one name
 * every engine that asks there reads.
 */
export function confirmationFields(
  confirmation: Confirmation | undefined,
  passwordField: "current_password" | "password" = "current_password",
): Record<string, string> {
  const fields: Record<string, string> = {};
  if (confirmation?.mfa_code) fields.mfa_code = confirmation.mfa_code;
  if (confirmation?.current_password)
    fields[passwordField] = confirmation.current_password;
  return fields;
}
