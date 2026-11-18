# StyleMyLook

A text-first men's hairstyle and beard guide. Browse a real catalog of
hairstyles and beards with search and filters, compare styles side by side,
save favorites, build transparent rule-based recommendations, and keep
persistent printable style cards. Administrators manage the catalog through a
token-authenticated CRUD API.

The recommendation engine is deliberately simple and auditable: every match
shows the exact rules that produced its score. It is a rule-based calculator,
not a probabilistic model.

## Requirements

- Node.js 22.5 or newer (the app uses the built-in `node:sqlite` module).
- Tested on Node 26.x.
- No npm dependencies. Node built-ins only.

## Setup

```sh
# Seed the catalog and create the admin user (password comes from the environment).
ADMIN_PASSWORD='choose-a-strong-password' npm run seed

# Start the server (default port 3000, bound to 127.0.0.1).
npm start
```

Open `http://127.0.0.1:3000/` in a browser.

Seeding is idempotent: catalog rows are inserted only when the hairstyle table
is empty, and the admin password is re-hashed only when it has changed.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port for the server |
| `STYLEMYLOOK_DB_PATH` | `./data/stylemylook.db` | SQLite database file path |
| `ADMIN_USERNAME` | `admin` | Admin username created by `npm run seed` |
| `ADMIN_PASSWORD` | none (required for seeding) | Admin password for `npm run seed` |

The admin password is read only from the environment. It is never hardcoded,
never logged, and never returned by any endpoint.

## API examples

All request and response bodies are JSON. Responses use camelCase fields.

### Public catalog

```sh
# List hairstyles (optional filters: faceShape, hairType, length, q)
curl 'http://127.0.0.1:3000/api/hairstyles?faceShape=round&hairType=curly'
curl 'http://127.0.0.1:3000/api/hairstyles?q=crew'

# One hairstyle by id
curl 'http://127.0.0.1:3000/api/hairstyles/1'

# List beards (optional filters: faceShape, length, q)
curl 'http://127.0.0.1:3000/api/beards?faceShape=round'
curl 'http://127.0.0.1:3000/api/beards/1'

# Transparent rule-based recommendations
curl -X POST 'http://127.0.0.1:3000/api/recommend' \
  -H 'Content-Type: application/json' \
  -d '{"faceShape":"round","hairType":"fine","length":"short"}'
```

Recommendation scoring: face shape match +3, hair type match +2, length match
+1, and +1 when a low-maintenance style suits fine or straight hair. Matches
are returned with their score and matched rules, sorted by score descending
then name ascending.

### Style cards (scoped by ownerKey)

```sh
# Create a card
curl -X POST 'http://127.0.0.1:3000/api/cards' \
  -H 'Content-Type: application/json' \
  -d '{"ownerKey":"my-browser-key","title":"Weekend look","notes":"Keep it short.","hairstyleId":1,"beardIds":[1]}'

# List cards for one owner
curl 'http://127.0.0.1:3000/api/cards?ownerKey=my-browser-key'

# Update a card (title, notes, hairstyleId, beardIds; send hairstyleId null to clear)
curl -X PUT 'http://127.0.0.1:3000/api/cards/1' \
  -H 'Content-Type: application/json' \
  -d '{"ownerKey":"my-browser-key","title":"Updated title","hairstyleId":null}'

# Delete a card
curl -X DELETE 'http://127.0.0.1:3000/api/cards/1?ownerKey=my-browser-key'
```

### Admin (Bearer token)

```sh
# Log in
curl -X POST 'http://127.0.0.1:3000/api/admin/login' \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"choose-a-strong-password"}'

# Create a hairstyle (use the token from the login response)
curl -X POST 'http://127.0.0.1:3000/api/admin/hairstyles' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -d '{"name":"New Cut","description":"A freshly added cut.","faceShapes":["oval"],"hairTypes":["wavy"],"length":"short","maintenance":"low","tags":["new"]}'

# Update and delete work the same way
curl -X PUT 'http://127.0.0.1:3000/api/admin/hairstyles/9' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -d '{"maintenance":"high"}'
curl -X DELETE 'http://127.0.0.1:3000/api/admin/hairstyles/9' \
  -H 'Authorization: Bearer YOUR_TOKEN'

# Inspect the session and log out
curl 'http://127.0.0.1:3000/api/admin/me' -H 'Authorization: Bearer YOUR_TOKEN'
curl -X POST 'http://127.0.0.1:3000/api/admin/logout' -H 'Authorization: Bearer YOUR_TOKEN'
```

The admin API also supports `GET/POST/PUT/DELETE` on `/api/admin/beards` with
the same shapes. Tokens expire after 24 hours. Repeated failed logins for one
username are rate limited.

Error responses always use the shape
`{ "error": { "code": "invalid_request", "message": "..." } }`.

## Tests

```sh
npm test
```

The suite uses the built-in Node test runner, boots the real HTTP server on an
ephemeral loopback port with a temporary database per file, and cleans up
after itself.

## Admin credential handling

- The admin password exists only in the `ADMIN_PASSWORD` environment variable
  at seed time and in salted scrypt hashes in the local database.
- Never commit a real password, and never put one in source code, docs, or
  shell history where it will be shared.
- There is no endpoint that reads, prints, or changes the password; changing
  it means re-running `npm run seed` with the new value.
