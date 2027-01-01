# @lyeve-labs/client-rest

Typed fetch functions for the LyEve Core REST endpoints: the engine's
`/api/admin/*` and `/api/v1/*` routes and the admin routes of the plugins listed
under [API](#api). Plugin routes outside that table have no function here.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org)

Each endpoint is one function. Every function takes an `HttpClient` from
`@lyeve-labs/client` after its required arguments, so you choose the
transport. The return types follow the engine's JSON responses, and the
package uses no `any`.

## Requirements

- **Node 24** or newer
- **[@lyeve-labs/client](https://www.npmjs.com/package/@lyeve-labs/client)** `>=0.4.0`, a peer dependency
- A running LyEve engine and an admin account on it

## Install

```bash
pnpm add @lyeve-labs/client @lyeve-labs/client-rest
# or npm install @lyeve-labs/client @lyeve-labs/client-rest
# or yarn add @lyeve-labs/client @lyeve-labs/client-rest
```

## Quick start

1. Point a fetch function at the engine. The functions call paths such as
   `/api/admin/schemas`, so the fetch you pass adds the host. The engine
   serves `/api/admin/*` on port 3001 and `/api/v1/*` on port 3002, and this
   one routes each path to its port. Behind a proxy that serves both under one
   host, use that host for both.

   ```ts
   import { createClient } from "@lyeve-labs/client";
   import { login, isMFAChallenge, getSchemas } from "@lyeve-labs/client-rest";

   const ADMIN_API = "http://localhost:3001";
   const CONTENT_API = "http://localhost:3002";

   const engineFetch: typeof fetch = (path, init) => {
     const url = String(path);
     const base = url.startsWith("/api/admin/") ? ADMIN_API : CONTENT_API;
     return fetch(new URL(url, base), init);
   };
   ```

2. Sign in and build a client that sends the token. When the account has
   MFA on, `login` answers with a challenge instead of a token. Finish it with
   `mfaVerify(challenge_token, code, client)`.

   ```ts
   const auth = await login(
     "you@example.com",
     "your-password",
     createClient(engineFetch),
   );
   if (isMFAChallenge(auth)) throw new Error("finish MFA with mfaVerify");

   const client = createClient(engineFetch, {
     Authorization: `Bearer ${auth.token}`,
   });
   ```

3. Call any function with the client.

   ```ts
   const schemas = await getSchemas(client);
   console.log(schemas.map((s) => s.name));
   ```

   You see the names of the content types on the engine, such as
   `[ 'author', 'post' ]`. A wrong password throws an `ApiError` with
   `status` 401, and too many sign-ins in a short time throw one with
   `status` 429.

## Use

These calls reuse the `client` from the quick start.

```ts
import {
  upsertSchema,
  listContent,
  createContent,
  listWebhooks,
  getWebhookHealth,
} from "@lyeve-labs/client-rest";

// Create or update a content type.
await upsertSchema(
  {
    name: "articles",
    display_name: "Articles",
    fields: [
      {
        name: "title",
        field_type: "text",
        required: true,
        unique: false,
        indexed: true,
      },
    ],
  },
  client,
);

// Create an entry, then read the list.
const article = await createContent("articles", { title: "Hello" }, client);
const entries = await listContent("articles", client, 20);
const titles = await listContent("articles", client, 20, 0, {
  fields: ["title"],
});

// Read the health of the first webhook.
const [webhook] = await listWebhooks(client);
if (webhook) console.log(await getWebhookHealth(webhook.id, client));
```

`createContent` returns the stored entry, with an `id`, the `data` you sent
and the `created_at` and `updated_at` timestamps. The `titles` list keeps only
`title` in each entry's `data`.

## API

| Module            | Functions                                                                                                                                                                                                                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| auth              | getSetupStatus, setup, login, mfaVerify, logout, getMe, isMFAChallenge                                                                                                                                                                                                                       |
| schemas           | getSchemas, getSchema, upsertSchema, deleteSchema, getSchemaStats                                                                                                                                                                                                                            |
| content           | listContent, getContent, createContent, updateContent, deleteContent, bulkCreateContent, publishContent, unpublishContent, listContentRevisions, restoreContentRevision, listContentRelations, setContentRelations, listContentCursor, aggregateContent                                      |
| users             | getUsers, createUser, updateUserRoles, deleteUser                                                                                                                                                                                                                                            |
| apikeys           | listAPIKeys, createAPIKey, revokeAPIKey, deleteAPIKey                                                                                                                                                                                                                                        |
| permissions       | listPermissions, upsertPermission, deletePermission                                                                                                                                                                                                                                          |
| webhooks          | listWebhooks, getWebhook, createWebhook, updateWebhook, deleteWebhook, testWebhook, listDeliveries, rotateSecret, retryDelivery, listDeadLetters, getDeadLetter, replayDeadLetter, dismissDeadLetter, deleteDeadLetter, getRetryConfig, updateRetryConfig, getWebhookHealth, getGlobalHealth |
| incoming-webhooks | listIncomingWebhooks, getIncomingWebhook, createIncomingWebhook, updateIncomingWebhook, deleteIncomingWebhook                                                                                                                                                                                |
| plugins           | getPluginStatus, getPluginSchema, getPluginConfig, savePluginConfig, resetPluginConfig                                                                                                                                                                                                       |
| search            | search, listSynonyms, getRanking                                                                                                                                                                                                                                                             |
| logs              | searchLogs, getLoggingLevels, getLoggingConfig, getLogVolume                                                                                                                                                                                                                                 |
| oauth             | listOAuthProviders, createOAuthProvider, updateOAuthProvider, deleteOAuthProvider                                                                                                                                                                                                            |
| entitlements      | getEntitlements                                                                                                                                                                                                                                                                              |
| gdpr              | exportSubject, eraseSubject                                                                                                                                                                                                                                                                  |
| apianalytics      | getSummary, getEndpoints, getTenants, getMethods, getAgents, getTrend, getAnomalies                                                                                                                                                                                                          |
| tenants           | listTenants, getTenant, createTenant, updateTenant, deleteTenant, archiveTenant, restoreTenant, archiveToColdStorage, listTenantArchives, restoreFromArchive                                                                                                                                 |
| graphql-admin     | listPersistedQueries, getPersistedQuery, createPersistedQuery, deletePersistedQuery, togglePersistedQuery                                                                                                                                                                                    |
| helpers           | isLegalHoldError, unwrapList, getList                                                                                                                                                                                                                                                        |

`isMFAChallenge` and the helpers take no client. `isLegalHoldError` tells
whether a thrown error is the engine's 409 refusal for data under a legal
hold. `unwrapList` turns a list response into an array, whether the engine
sent a bare array, its `data` envelope or `null`. `getList` fetches a path and
does the same.

Optional arguments follow the client:

- `listContent(schema, client, limit, offset, options)`, where `limit` is 25 and `offset` is 0 by default
- `listContentCursor(schema, client, cursor, limit, options)`, where `limit` is 20 by default
- `aggregateContent(schema, client, options)`
- `getContent(schema, id, client, options)`
- `listDeliveries(id, client, limit)`, where `limit` is 50 by default
- `rotateSecret(id, client, newSecret)`, which generates a secret when `newSecret` is left out
- `listTenants(client, limit, offset)`
- `listDeadLetters(client, status, limit, offset)`
- `searchLogs(client, params)`
- `getLogVolume(client, window)`, where `window` is `"1h"` by default
- `getRanking(client, schema)`, where `schema` is `"*"`, the global default, when left out
- `deleteTenant(id, client, confirmation)`, and the same last argument on the calls under [Confirmed changes](#confirmed-changes)

### Confirmed changes

Before some changes the engine asks the person at the session for an
authenticator code or a password. Which changes depends on its version. These
functions take the answer as `Confirmation`, their last argument:

- `deleteTenant`, `restoreTenant` and `restoreFromArchive`
- `createAPIKey`
- `createUser` and `updateUserRoles`, when they grant `super_admin`
- `createOAuthProvider` and `updateOAuthProvider`

```ts
await deleteTenant(id, client, { mfa_code: "123456" });
await restoreTenant(id, client, { current_password: password });
```

- An account with an authenticator app answers with `mfa_code`, and one with no second factor answers with `current_password`. Without an authenticator app, an account that has a passkey or no password cannot confirm.
- A change the engine asks about and gets no answer for throws an `ApiError` with `status` 403, whose message says which of the two it needs.
- A wrong answer is a 403 too. Too many of them answer 429 for a while.
- An API key or an admin token cannot make these changes, because no person is there to answer.
- An engine that does not ask may refuse the answer as a field it does not know. Call without it first, and on a 403 that asks, call again with the answer.
- Do not send a code through `createRetryFetch` from `@lyeve-labs/client`. Each code is accepted once, so a repeat answers 403 and hides the first error.

### Content read options

The three content reads take `ContentReadOptions`:

- `populate` names relation fields to resolve inline. Dot notation nests (`author.avatar`), and `*` is every relation at that level.
- `depth` resolves every relation down to that many levels.
- `locale` serves entries in a language when the localization plugin is on, ahead of the Accept-Language header, and each entry served in a locale carries `resolved_locale`. A malformed tag is refused with 400.
- `fields` narrows each entry's `data` to the named fields. A field the content type does not have, or one the caller cannot read, is refused with 400. An engine that predates `fields` ignores it and returns every field.

`listContent` takes `ContentListOptions`, which adds `filters`. Each filter
keeps the entries whose column equals the value, as in
`{ filters: { author_id: "..." } }`.

- The comparison follows the column's collation, so a text match ignores case on MySQL and SQL Server but not on Postgres.
- A relation is filtered by its column.
- A column the content type does not have is refused with 400.
- A column the caller cannot read is refused with 403, and so is a `_status` other than `published` from a caller who cannot read drafts.

The cursor read takes no filters.

### Content counts

`aggregateContent` counts the entries `listContent` returns over all its pages
for the same `filters`. With `groupBy` it also counts the entries for each
value of one field:

```ts
const { count, groups, more } = await aggregateContent("assets", client, {
  groupBy: "status",
});
```

- `groupBy` takes a text field with options, a boolean field or a `belongs_to` relation. Any other field is refused with 422, and one the caller cannot read with 403.
- `groups` lists the largest count first. A `value` of `null` counts the entries with no value.
- `more` is true when the entries hold more values than the 200 that `groups` lists.
- The call needs an engine that serves `GET /api/v1/content/{schema}/aggregate`.

## Local development

Development runs on Node 26.12.1 and pnpm 11.25.0, the versions `mise.toml`
and the `packageManager` field pin.

```bash
pnpm install        # install dependencies
pnpm check          # type-check
pnpm test           # run the vitest suite
pnpm format:check   # check formatting with prettier
pnpm build          # check the version, then tsup and publint write dist/
```

CI runs the last four on every push and pull request to `main` and `dev`.

## Project layout

```
src/
  index.ts            # public API (re-exports all modules)
  auth.ts             # authentication endpoints
  schemas.ts          # schema CRUD
  content.ts          # content CRUD, revisions, relations
  users.ts            # user management
  apikeys.ts          # API key lifecycle
  confirmation.ts     # the answer a sensitive change asks for
  permissions.ts      # RBAC permissions
  webhooks.ts         # webhooks, deliveries, dead letters
  incoming-webhooks.ts
  plugins.ts          # plugin status and config
  search.ts           # full-text search
  logs.ts             # log querying
  oauth.ts            # OAuth providers
  entitlements.ts     # license entitlements
  gdpr.ts             # data export/erasure
  legal-hold.ts       # the legal hold refusal
  apianalytics.ts     # API usage analytics
  tenants.ts          # tenant lifecycle
  graphql-admin.ts    # persisted queries
  envelope.ts         # list envelope helpers
tests/                # vitest test suite
```

## Versioning

`@lyeve-labs/client-rest` follows [SemVer](https://semver.org). While under `1.0`,
breaking changes bump the **minor** version. Additive changes bump the **patch**.
Every release is logged in [`CHANGELOG.md`](CHANGELOG.md).

## Contributing

Bug reports and feature requests are welcome. Work starts from `dev`: cut your
branch from `dev` and open the pull request back into `dev`. The `main` branch
holds the tagged releases. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the
setup and conventions.

## License

MIT. See [`LICENSE`](LICENSE).
