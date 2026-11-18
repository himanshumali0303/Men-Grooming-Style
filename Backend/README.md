# StyleMyLook Django Backend

Django/DRF backend for the StyleMyLook React app. The Vite frontend calls this API for catalogue data, authentication, premium access, celebrities, site assets, and protected media.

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
.venv/Scripts/python.exe manage.py migrate_frontend_images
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

All routes are under `/api/v1`. Full request and response details are in `docs/API_DOCUMENTATION.md`.

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Deployment health check |
| GET | `/catalogue/face-shapes` | Public | All seven shapes |
| POST | `/catalogue/face-shape/detect` | Public | Estimate a shape from one portrait |
| GET | `/catalogue/hairstyles` | Public | Paginated hairstyle summaries |
| GET | `/catalogue/hairstyles/{slug}` | Public/optional | Hairstyle detail |
| GET | `/catalogue/beards` | Public | Paginated beard summaries |
| GET | `/catalogue/beards/{slug}` | Public/optional | Beard detail |
| GET | `/catalogue/recommendations?faceShape=oval` | Public | Eight rows per type |
| GET | `/catalogue/celebrities` | Public | Celebrity references grouped by face shape |
| GET | `/catalogue/site-assets` | Public | Logo, hero, texture, output, and archive assets |
| GET | `/catalogue/media/{id}/{view}` | Public/optional | Protected style media delivery |
| POST | `/auth/register` | Public | Account registration |
| POST | `/auth/login` | Public | Email/password login |
| POST | `/auth/refresh` | Public | Rotate refresh token |
| POST | `/auth/logout` | Bearer | Blacklist refresh token |
| GET | `/auth/me` | Bearer | Current account and entitlements |
| GET | `/premium/packs` | Public | Pricing metadata; cards are purchased individually |
| GET | `/me/entitlements` | Bearer | Current user's entitlements |
| POST | `/payments/razorpay/orders` | Bearer | Create Razorpay order |
| POST | `/payments/razorpay/verify` | Bearer | Verify payment and grant access |
| POST | `/payments/razorpay/webhook` | Signature | Authoritative payment reconciliation |
| GET | `/payments/orders/{orderId}` | Bearer | Current user's order |

The historical integration contract remains in `API_INTEGRATION_CONTRACT.md`; current media and API details are in `docs/API_DOCUMENTATION.md`.

Queries support `page`/`pageSize`, `faceShape`, `q`, `maintenance`, and `hairLength` or `beardLength`.

## Payments

Configure:

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Payment order creation requires `recommendationId` and `type`; the amount is derived server-side from the linked pricing pack. The client must not send trusted amount, currency, user, pack, face-shape, or status values. The verify endpoint checks the Razorpay signature and captured payment; the webhook is the authoritative path and is idempotent by event ID.

Use the webhook URL:

```text
https://<api-host>/api/v1/payments/razorpay/webhook
```

Premium packs and prices are managed in Django admin. Purchases unlock one recommendation card, not a pack. Do not hardcode prices in the frontend.

## Tests

```bash
cd Backend
.venv/Scripts/python.exe manage.py check
.venv/Scripts/python.exe manage.py test
```

The test suite covers auth, catalogue counts and source IDs, missing assets, face-shape detection validation, premium access, server-side pricing, idempotency, signatures, and webhook reconciliation.

## Admin and Media

Django admin is available at `/admin/` (trailing slash required). Create a
superuser with:

```bash
.venv/Scripts/python.exe manage.py createsuperuser
```

Catalogue images are served from Django-managed media, not from
`Frontend/public/assest/`:

- `MEDIA_ROOT` contains public previews, face shapes, celebrities, and site assets.
- `PROTECTED_MEDIA_ROOT` contains original and optimized style media.
- `/media/stylemylook/protected/` is denied by the public media route.
- `/api/v1/catalogue/media/{id}/{view}` enforces free/premium access.
- Locked premium responses expose only a public front preview.
- A purchase unlocks exactly one `recommendationId` + `type` card. Other face
  shapes and styles stay locked.
- The frontend fetches unlocked premium views with its Bearer token.

Run `migrate_frontend_images` after importing the catalogue or changing assets.
It resolves existing URLs and folder names, copies originals, generates WebP
derivatives, seeds celebrity/site-asset records, and records hashes for
idempotent reruns. Source assets are not deleted.

Set `PUBLIC_MEDIA_BASE_URL` when the API and frontend are on different origins.
The Vite development proxy forwards both `/api` and `/media` to Django.

Server-side face-shape detection uses MediaPipe 0.10.35 and the model at
`catalogue/data/face_landmarker.task`. Override the model path with
`FACE_LANDMARKER_MODEL` when deploying a different compatible model.

## Pending Product Decisions

Before enabling paid traffic, confirm:

- premium card price, currency, and which styles remain premium
- whether email verification is required
- production CORS/API/media origins
- whether refunds are in scope


 himanshu@gmai.com
 himanshu