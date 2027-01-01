# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `listContent`, `listContentCursor` and `getContent` take `ContentReadOptions` as a last argument: `populate`, `depth`, `locale` and `fields`. Every existing call sends the same request it did.
- `listContent` takes `filters` in `ContentListOptions`, sent as `filters[column]=value`, each keeping the entries whose column equals the value by the column's collation.
- `listPermissions` and `upsertPermission` return `PermissionRule`, a `Permission` with `row_condition`, and `upsertPermission` takes `row_condition`. Null removes the condition. An engine that enforces conditions on staff roles refuses a save that leaves the key out while the stored rule has one.
- `aggregateContent` counts the entries of a content type, and with `groupBy` the entries for each value of one field. It takes the `filters` that `listContent` takes and returns `ContentCounts`. It needs an engine that serves `GET /api/v1/content/{schema}/aggregate`.
- `deleteTenant`, `restoreTenant`, `restoreFromArchive`, `createAPIKey`, `createUser`, `updateUserRoles`, `createOAuthProvider` and `updateOAuthProvider` take a `Confirmation` as a last argument: the caller's current authenticator code, or their own password. The engine asks for it before these changes and refused every call with a 403, because the client had no way to send it. A call without one sends the same request it did.

### Removed

- `ContentRelation` no longer has `schema_name`. The engine stops sending it on a content entry. A related entry belongs to the content type the relation field points at.

## [0.3.2] - 2026-10-22

### Changed

- The package is developed, tested and built on Node 26.12.1 with pnpm 11.25.0 only. It still supports Node 24 or later and any package manager for the people who install it, and its built output is unchanged.

### Security

- The development tools moved past every advisory pnpm audit reported, vitest and Vite among them. None of them ships in the package.

## [0.3.1] - 2026-10-20

### Fixed

- Log levels are typed as the names the engine sends, such as `"INFO"` or `"DEBUG"`, for the default level and for every tenant and plugin. They were typed as numbers, so a comparison against a number never matched and formatting the value was a type error for correct code. Code that treated a level as a number gets a type error where it was already wrong at run time.
- The type tests run under the type check. They asserted with `expectTypeOf`, which does nothing at run time, and the type check never read them, so they passed whatever the types said.

## [0.3.0] - 2026-10-01

### Changed

- **Breaking:** `setup(email, password, setupToken, client)` takes the engine's
  setup token as its third argument and sends it as `setup_token`. The engine
  creates the first super admin only for a caller holding that token (its
  `LYEVE_SETUP_TOKEN`, or the one-time token it logs at boot) and answers
  401 otherwise, so the old three-argument call can no longer succeed. Callers
  add the token; nothing else about the response changes. Release this in the
  next minor version.
- `getSetupStatus` returns `SetupStatus`, which adds the optional
  `token_source` (`"env"` or `"log"`) the engine reports while setup is open.

### Removed

- **Breaking:** `rollbackPlugin`, `getMigrationCompat`, `safeUpgradePlugin`,
  `getChangelog` and the types `MigrationCompatibilityResult` and
  `RollbackResult`. The engine no longer serves those routes: a plugin's
  version moves with the engine image and its migrations run when the engine
  starts. Release this in the next minor version.
- The `providers` module: `listProviders`, `getProvider`, `createProvider`,
  `updateProvider`, `deleteProvider`, `listCapabilities`, `upsertCapability`,
  `getMetrics`, `getDashboard`, `listFallbackRules`, `PROVIDER_TYPES`,
  `CAPABILITIES` and their types. Every one of them called
  `/api/admin/providers*`, which the engine no longer serves, so each call
  answered 404. AI provider configuration lives under `/api/admin/ai/providers`,
  served by the AI plugin.

### Fixed

- `SetupStatus` declares `mode`, which an engine in setup mode reports as
  `"setup"`, and the `updateContent` doc says it is a partial update: only
  the fields sent are written and validated.
- `listPersistedQueries` and `createPersistedQuery` call
  `/api/admin/graphql/persisted-queries/`. The server registers the persisted
  query routes under that prefix with a wildcard, so the bare path they used
  answered 404. `listPersistedQueries` returns the server's
  `{ data, total, limit, offset }` envelope and takes optional `search`,
  `limit` and `offset`. `PersistedQuery` and `PersistedQueryInput` carry the
  fields the server sends and reads (`query_hash`, `query`, `operation_name`,
  `description`, `enabled`) instead of `id`, `name` and `variables`, which it
  never had.
- The README examples compile against the exported API, the declared Node
  floor reads 24, and the argument order of the functions that take optional
  arguments after the `HttpClient` is listed.

### Added

- `PluginStatus` carries `version`, `manifest` and `routes`, the routes a
  running plugin serves with their method, pattern and group. The types
  `PluginManifest`, `PluginRoute` and `PluginRouteGroup` are exported.
- `getPersistedQuery` and `togglePersistedQuery`, for the two routes the
  server serves that the client did not reach.

### Deprecated

- `updatePersistedQuery`. The server has no route that edits a persisted
  query, so it always fails with 405. A query is keyed by the hash of its
  text: store the new text and delete the old entry.

## [0.2.3] - 2026-09-12

### Fixed

- The package manifest carries `repository`, `homepage` and `bugs`, so the npm
  page links back to the source and the issue tracker. It published with none
  of the three, which left a reader on npm with no way back to the code.

### Changed

- The declared Node floor is 24. Continuous integration has run on Node 24 for
  some time and the manifest still said 20, which described a runtime nothing
  was tested against. Node 22 consumers are no longer within the declared
  range.
- `prepublishOnly` runs the build, so a publish cannot skip the package lint,
  the dist check or the version check. All three ran only from the build
  script before, and a bare publish uploaded whatever `dist` happened to hold.
  The version check refuses when `package.json` and the CHANGELOG head name
  different versions.

## [0.2.2] - 2026-09-09

### Changed

- Documentation and shipped strings no longer carry em dashes, unicode
  ellipses or unicode bullets. Where a string is an error or a log line the
  wording changed and nothing else: status codes, machine-readable error codes
  and behavior are untouched, so a client matching on a code is unaffected.
- An elision inside a code span now uses three ASCII periods, so a reader who
  copies one gets something their tool accepts.

## [0.2.1] - 2026-09-07

### Changed

- Every workflow action reference names the commit it resolves to rather than a
  tag, with the version beside it so the reference stays readable. This package
  publishes to npm and its workflows hold a publish token, and a tag is a moving
  reference the action author can repoint at any time.
- Built on Go 1.27.1, node 26.8.1 and pnpm 11.25.0. The organization had been building
  on two Go versions at once, resolved by which directory you were standing in.
- Build scripts are named explicitly, which pnpm 11 requires before it runs them.

## [0.2.0] - 2026-09-02

### Fixed

- `listContentCursor` returned an empty page every time. `CursorPage` declared
  `items` and a `total`, and the route answers `{"data": [...],
"next_cursor": "..."}` with no total - so `page.items` was `undefined` on
  every call. The response is mapped to the declared shape now, and `total` is
  gone from the type because the route does not send one.
- The test fixture returned the shape the client wanted rather than the one the
  route sends, which is why this passed.

## [0.1.7] - 2026-09-02

### Changed

- CONTRIBUTING documents the branch model. It covered commits and releases but never said which branch a change starts from: work branches off `dev` and the PR goes back into `dev`, while `main` takes merges and carries the release tags.

## [0.1.6] - 2026-08-12

### Changed

- Raise the `@lyeve-labs/client` peer floor to 0.2.1. The previous floor allowed
  0.1.x, which was never published to the registry.

## [0.1.5] - 2026-08-11

### Changed

- Move to node 24 and pnpm 10.33.4, and test against client 0.3.0.

Carries the 0.1.4 collection-unwrap fix as well. 0.1.4 was tagged but never
published, so this is the first release to reach the registry since 0.1.3 and the
first to actually ship that fix.

## [0.1.4] - 2026-08-06

### Fixed

- Collection reads went through a single envelope unwrap. `listAPIKeys`, `listWebhooks`, `listIncomingWebhooks`, `listTenants`, the three OAuth provider reads and `search` each assumed one of the two shapes the engine answers with (`{data,limit,offset,total_count}` or a bare array). The mismatched half returned an empty list from a request that had succeeded, so nothing threw and the page simply rendered nothing. `unwrapList`/`getList` in `envelope.ts` now accept both.

## [0.1.3] - 2026-08-04

### Fixed

- Split the `types` export condition so TypeScript resolves `.d.ts` under `import` and `.d.cts` under `require`.
- Type `listContent` as a bare array to match what the endpoint returns.

## [0.1.2] - 2026-07-28

Published with no user-facing changes; repository tooling only.

## [0.1.1] - 2026-07-24

### Fixed

- `listContent` return type corrected to `{ items: Content[]; total: number }` to match the actual API envelope.
- `rollbackPlugin` parameter order changed to `(name, client, n?)` so TypeScript can infer types without callers passing undefined for the client.
- Test fixtures updated to use correct field names (`schema_name`, `max_attempts`, `base_delay_ms`, `max_delay_ms`).
- README usage examples fixed to match actual function signatures.

## [0.1.0] - 2026-07-23

### Added

- Initial release.
- Typed fetch functions for all `/api/admin/*` and `/api/v1/*` REST endpoints, following a consistent `(client, ...params)` dependency-injection pattern.
- Auth operations: login, MFA verification, logout, session status, and token management.
- Schema CRUD with upsert, content CRUD with bulk operations, publish/unpublish workflows, revision history, and relation management.
- Webhook lifecycle management including testing, delivery inspection, retry, dead-letter queue operations, and global health monitoring.
- Plugin management: status reporting, configuration, migration compatibility checks, safe upgrades, and rollback support.
- Search with facet aggregation, synonym management, and ranking configuration.
- System logging: log search with filtering, logging level management, config inspection, and volume monitoring.
- Tenant lifecycle: create, update, delete, archive, restore, and cold-storage archiving.
- Provider registry for AI/LLM provider configurations with capability management, metrics, and fallback rules.
- API analytics: summary, endpoint breakdown, agent metrics, trend analysis, and anomaly detection.
- OAuth provider management, entitlements inspection, GDPR data subject requests (export/erase), API key management, permission CRUD, incoming webhooks, and GraphQL persisted-query management.
