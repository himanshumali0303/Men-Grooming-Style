# StyleMyLook Django Backend

Django/DRF backend for the existing StyleMyLook React app. The React app is not modified by this backend and does not call the API yet.

## Requirements

- Python 3.12+ (the local environment uses Python 3.13)
- Node.js only for the catalogue exporter/import snapshot
- SQLite for local development, PostgreSQL supported through environment variables

## Local Setup

```bash
cd Backend
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.txt
cp .env.example .env
.venv/Scripts/python.exe manage.py migrate
.venv/Scripts/python.exe manage.py import_frontend_catalogue
.venv/Scripts/python.exe manage.py runserver
```

On macOS/Linux use `.venv/bin/python` instead of `.venv/Scripts/python.exe`.

Set `DJANGO_SECRET_KEY`, `CORS_ALLOWED_ORIGINS`, and production Razorpay values in `.env`. Never commit `.env`.

## Catalogue Data

The canonical frontend datasets are in `Frontend/src/data/` and `Frontend/public/assest/`. Do not use `Frontend/src/seed.mjs`; it is an unrelated legacy 8/6 catalogue.

Regenerate the import snapshot after frontend data changes:

```bash
cd Backend
node scripts/export_frontend_catalogue.mjs
.venv/Scripts/python.exe manage.py import_frontend_catalogue
```

Expected import result:

- 33 unique hairstyles and 48 hairstyle recommendation rows
- 28 unique beards and 48 beard recommendation rows
- 7 face shapes, with `triangle` exposed but unsupported
- 8 hairstyle and 8 beard recommendations for each supported shape
- Missing assets are preserved as `null`

The importer is idempotent and preserves admin-configured premium access fields.

## API

All routes are under `/api/v1`.

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Deployment health check |
| GET | `/catalogue/face-shapes` | Public | All seven shapes |
| GET | `/catalogue/hairstyles` | Public | Paginated hairstyle summaries |
| GET | `/catalogue/hairstyles/{slug}` | Public/optional | Hairstyle detail |
| GET | `/catalogue/beards` | Public | Paginated beard summaries |
| GET | `/catalogue/beards/{slug}` | Public/optional | Beard detail |
| GET | `/catalogue/recommendations?faceShape=oval` | Public | Eight rows per type |
| POST | `/auth/register` | Public | Account registration |
| POST | `/auth/login` | Public | Email/password login |
| POST | `/auth/refresh` | Public | Rotate refresh token |
| POST | `/auth/logout` | Bearer | Blacklist refresh token |
| GET | `/auth/me` | Bearer | Current account and entitlements |
| GET | `/premium/packs` | Public | Active premium packs |
| GET | `/me/entitlements` | Bearer | Current user's entitlements |
| POST | `/payments/razorpay/orders` | Bearer | Create Razorpay order |
| POST | `/payments/razorpay/verify` | Bearer | Verify payment and grant access |
| POST | `/payments/razorpay/webhook` | Signature | Authoritative payment reconciliation |
| GET | `/payments/orders/{orderId}` | Bearer | Current user's order |

The full request/response contract is in `API_INTEGRATION_CONTRACT.md`. The frontend audit is in `FRONTEND_INTEGRATION_AUDIT.md`.

Queries support `page`/`pageSize`, `faceShape`, `q`, `maintenance`, and `hairLength` or `beardLength`.

## Payments

Configure:

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Payment order creation uses server-side pack amounts. The client must not send trusted amount, currency, user, or status values. The verify endpoint checks the Razorpay signature and captured payment; the webhook is the authoritative path and is idempotent by event ID.

Use the webhook URL:

```text
https://<api-host>/api/v1/payments/razorpay/webhook
```

No premium packs or prices are seeded. Create approved packs in Django admin before enabling paid traffic.

## Tests

```bash
cd Backend
.venv/Scripts/python.exe manage.py check
.venv/Scripts/python.exe manage.py test
```

The test suite covers auth, catalogue counts and source IDs, missing assets, premium access, server-side pricing, idempotency, signatures, and webhook reconciliation.

## Admin and Media

Django admin is available at `/admin/`. Create a superuser with:

```bash
.venv/Scripts/python.exe manage.py createsuperuser
```

Existing assets remain under `Frontend/public/assest/` and are returned as root-relative URLs. If the API and frontend are on different origins, set `PUBLIC_MEDIA_BASE_URL` to the media host. Premium enforcement is currently API/content-level; the files themselves remain publicly served under `/assest`.

## Pending Product Decisions

Before enabling paid traffic, confirm:

- premium pack contents, scope, price, and currency
- whether email verification is required
- production CORS/API/media origins
- whether premium media must move behind authenticated storage
- whether refunds are in scope
