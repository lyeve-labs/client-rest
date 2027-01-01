import { describe, it, expect, vi } from "vitest";
import { createClient, type HttpClient } from "@lyeve-labs/client";
import {
  type Confirmation,
  createAPIKey,
  createOAuthProvider,
  createUser,
  deleteTenant,
  restoreFromArchive,
  restoreTenant,
  updateOAuthProvider,
  updateUserRoles,
} from "../src/index.js";

const key = { name: "ci", roles: ["editor"], schemas: [] };
const provider = {
  name: "Example",
  client_id: "cid",
  client_secret: "sec",
  issuer_url: "https://id.example.com",
  scopes: ["openid"],
  roles_claim: "",
  default_roles: ["viewer"],
  enabled: true,
};
const account = {
  email: "a@example.com",
  password: "new-account-pw",
  roles: ["super_admin"],
};

interface Case {
  name: string;
  call: (client: HttpClient, answer?: Confirmation) => Promise<unknown>;
  /** The body without an answer. Undefined is a request with no body. */
  body: Record<string, unknown> | undefined;
  /** The field the route reads the caller's password from. */
  passwordField: string;
}

const cases: Case[] = [
  {
    name: "deleteTenant",
    call: (c, a) => deleteTenant("t1", c, a),
    body: undefined,
    passwordField: "password",
  },
  {
    name: "restoreTenant",
    call: (c, a) => restoreTenant("t1", c, a),
    body: {},
    passwordField: "password",
  },
  {
    name: "restoreFromArchive",
    call: (c, a) => restoreFromArchive("t1", "a1", c, a),
    body: {},
    passwordField: "password",
  },
  {
    name: "createAPIKey",
    call: (c, a) => createAPIKey(key, c, a),
    body: key,
    passwordField: "password",
  },
  {
    name: "createUser",
    call: (c, a) =>
      createUser(account.email, account.password, account.roles, c, a),
    body: account,
    passwordField: "current_password",
  },
  {
    name: "updateUserRoles",
    call: (c, a) => updateUserRoles("u1", ["super_admin"], c, a),
    body: { roles: ["super_admin"] },
    passwordField: "current_password",
  },
  {
    name: "createOAuthProvider",
    call: (c, a) => createOAuthProvider(provider, c, a),
    body: provider,
    passwordField: "current_password",
  },
  {
    name: "updateOAuthProvider",
    call: (c, a) => updateOAuthProvider("o1", { name: "Example" }, c, a),
    body: { name: "Example" },
    passwordField: "current_password",
  },
];

async function sentBody(
  call: Case["call"],
  answer?: Confirmation,
): Promise<unknown> {
  const fetchFn = vi.fn(
    async (_url: string, _init: RequestInit): Promise<Response> =>
      new Response("{}", { status: 200 }),
  );
  await call(createClient(fetchFn as unknown as typeof fetch), answer);
  expect(fetchFn).toHaveBeenCalledTimes(1);
  const { body } = fetchFn.mock.calls[0][1];
  return body === undefined ? undefined : JSON.parse(String(body));
}

describe.each(cases)("$name confirmation", ({ call, body, passwordField }) => {
  it("sends the authenticator code", async () => {
    expect(await sentBody(call, { mfa_code: "123456" })).toEqual({
      ...body,
      mfa_code: "123456",
    });
  });

  it(`sends the caller's password as ${passwordField}`, async () => {
    expect(await sentBody(call, { current_password: "own-pw" })).toEqual({
      ...body,
      [passwordField]: "own-pw",
    });
  });

  it.each([
    ["no answer", undefined],
    ["an empty answer", {}],
    ["blank fields", { mfa_code: "", current_password: "" }],
  ])("sends nothing extra for %s", async (_name, answer) => {
    expect(await sentBody(call, answer)).toEqual(body);
  });
});
