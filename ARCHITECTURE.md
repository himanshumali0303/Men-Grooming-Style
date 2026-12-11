# StyleMyLook Architecture

## Module map

| Module | Responsibility |
| --- | --- |
| `src/db.mjs` | Opens the SQLite database (`node:sqlite` `DatabaseSync`), creates the schema and indexes, exposes `nowIso()` and camelCase row mappers, and owns the shared enum validation helpers. |
| `src/rules.mjs` | Pure, deterministic recommendation engine. No I/O, no randomness, no clock access. Imports and unit tests need nothing but plain objects. |
| `src/admin-auth.mjs` | Password hashing (scrypt), bearer session create/verify/destroy, and the in-memory login rate limiter. |
| `src/server.mjs` | `node:http` server: routing, body parsing, validation, static files, security headers, and error responses. Exports `startServer({ port, dbPath })`. |
| `src/seed.mjs` | Idempotent catalog seeding (8 hairstyles, 6 beards), admin user creation/update, and a CLI entry point that requires `ADMIN_PASSWORD` from the environment. Exports `seedCatalog(db)` and `ensureAdmin(db, username, password)` for programmatic use. |
| `public/` | Vanilla static front end (`index.html`, `styles.css`, `app.js`). Hash router, favorites and compare state in `localStorage`, safe DOM construction, print stylesheet for style cards. |

## Request flow

```
browser
  |
  |  GET/POST/PUT/DELETE (same origin, JSON)
  v
src/server.mjs
  |-- decode + contain path (reject "..", encoded traversal, null bytes)
  |-- security headers on every response
  |-- /api/*  -> route table
  |      |-- public:  hairstyles, beards, recommend, cards
  |      |-- admin:   Bearer token -> verifySession (db) -> handler
  |      |-- body:    drain -> 256KB cap -> JSON parse -> 400 on invalid
  |      `-- handler -> src/db.mjs (SQL) + src/rules.mjs (recommend only)
  |-- / , /styles.css , /app.js -> read from public/ (fixed file map)
  `-- anything else -> plain text 404 page
```

Responses are always JSON for `/api/*` and plain text for the static 404
page. Errors always use `{ error: { code, message } }`.

## Database schema

SQLite file at `STYLEMYLOOK_DB_PATH` (default `./data/stylemylook.db`).
`PRAGMA foreign_keys = ON`. JSON-array columns are stored as TEXT and parsed
by the row mappers in `src/db.mjs`.

| Table | Columns (summary) |
| --- | --- |
| `hairstyles` | `id`, `name`, `description`, `face_shapes` (JSON array), `hair_types` (JSON array), `length`, `maintenance`, `tags` (JSON array), `created_at`, `updated_at` |
| `beards` | `id`, `name`, `description`, `face_shapes` (JSON array), `length`, `tags` (JSON array), `created_at`, `updated_at` |
| `cards` | `id`, `owner_key`, `title`, `notes`, `hairstyle_id` (nullable, `ON DELETE SET NULL`), `beard_ids` (JSON array of ints), `created_at`, `updated_at` |
| `admin_users` | `id`, `username` (unique), `password_salt`, `password_hash`, `created_at` |
| `admin_sessions` | `id`, `token` (unique), `username`, `expires_at`, `created_at` |

Indexes: `idx_cards_owner_key`, `idx_admin_sessions_token`.

## Security decisions

- Passwords: `crypto.scryptSync` with N=16384, r=8, p=1, a 16-byte random
  salt rendered as hex, 64-byte output rendered as hex. Verification uses
  `crypto.timingSafeEqual` on equal-length buffers; malformed stored hashes
  fail closed.
- Sessions: 32 random bytes rendered as hex as the bearer token, stored
  server-side with a 24-hour expiry. Expired rows are deleted on the next
  verification attempt.
- No cookies are set, so classic cross-site request forgery does not apply to
  the bearer-token admin API. A cross-origin page cannot read another
  origin's responses, and the server sends no CORS headers at all, so the API
  is same-origin only. Bearer tokens are sent explicitly by the caller.
- Login rate limit: an in-memory per-username counter allows at most 5 failed
  attempts per 60-second window, then answers 429. A successful login resets
  the counter. The limiter is per process and intentionally simple.
- Request bodies are capped at 256KB; larger bodies get a 413 and the
  connection is closed.
- Every response sets `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`.
- Path containment: raw request paths are percent-decoded and rejected when
  any segment is `..` or contains a null byte. Static files come from a fixed
  name-to-file map, so no user input reaches the file system as a path.
- Errors never include stack traces or SQL text. Unexpected failures are
  logged server-side and answered with a generic 500.
- Cards are scoped by a client-generated `ownerKey` string rather than
  sessions; a wrong or missing key simply matches no rows (404), so card
  existence is not disclosed across owners.
- The server binds to `127.0.0.1` only.

## Recommendation transparency

`src/rules.mjs` scores every hairstyle with four explicit rules:

1. `faceShape match: <name>` adds 3 when the requested face shape is in the
   style's face shapes.
2. `hairType match: <name>` adds 2 for the requested hair type.
3. `length match: <name>` adds 1 when a length is requested and matches.
4. `low maintenance suits <hairType>` adds 1 to every low-maintenance style
   when the requested hair type is `fine` or `straight`.

Matches with a positive score are sorted by score descending, then name
ascending. Each match carries its `matchedRules`, and the response's
`rulesApplied` is the deduped, sorted union of all matched rules. There is no
randomness, ranking model, or hidden weighting: the same inputs always produce
the same output, and the output explains itself.

## Test strategy

`npm test` runs `node --test test/` with three files:

- `test/rules.test.mjs` covers the pure engine: scoring sums, the length and
  low-maintenance bonuses, empty results, deterministic ordering, and
  `rulesApplied` dedup and sort.
- `test/api.test.mjs` boots the real server on port 0 with a temporary
  database, seeds the catalog, and exercises the public API: list and filters,
  by-id lookups, recommendations, card create/read/update/delete with owner
  isolation, null-to-unset updates, JSON error shapes, 404/405 behavior, the
  256KB body cap, static file serving, security headers, and path traversal
  attempts over a raw socket.
- `test/admin.test.mjs` covers scrypt hashing, login success and failure
  parity, the rate limit and its reset, bearer session lifecycle including
  expiry cleanup, full admin CRUD round-trips for both resources, uniform 401
  behavior, and the absence of password material in any response body.

Each test file creates its own temporary database directory and closes the
server and removes the directory in teardown, so runs are independent and
leave no state behind.
