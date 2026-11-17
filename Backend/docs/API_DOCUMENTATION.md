# StyleMyLook API Documentation

Base URL: `/api/v1`

All responses are JSON unless a media file is requested. Authentication uses a
Bearer JWT access token:

```http
Authorization: Bearer <access-token>
```

Errors use one envelope:

```json
{
  "error": {
    "code": "invalid_request",
    "message": "Human-readable message.",
    "fields": {
      "fieldName": ["Validation detail."]
    }
  }
}
```

## Health

### `GET /health`

Returns `{"status": "ok", "version": "v1"}`.

## Authentication

### `POST /auth/register`

```json
{
  "email": "user@example.com",
  "password": "A-strong-password-123",
  "displayName": "Optional Name"
}
```

Returns `201` with `user`, `access`, and `refresh`.

### `POST /auth/login`

```json
{
  "email": "user@example.com",
  "password": "A-strong-password-123"
}
```

Returns `access`, `refresh`, and the serialized `user`.

### `POST /auth/refresh`

```json
{"refresh": "<refresh-token>"}
```

Returns a rotated `access` token and, when rotation is enabled, a new `refresh`.

### `POST /auth/logout`

Requires Bearer auth. Body: `{"refresh": "<refresh-token>"}`. Blacklists the
refresh token and returns `204`.

### `GET /auth/me`

Requires Bearer auth. Returns the current user and active entitlements.

## Catalogue

All catalogue GET routes are public. When a Bearer token is present, premium
access is evaluated for that user.

### `GET /catalogue/face-shapes`

```json
{
  "results": [
    {
      "id": "oval",
      "name": "Oval",
      "description": "Balanced proportions...",
      "illustration": "oval",
      "imageUrl": "/media/stylemylook/face-shapes/oval.png",
      "imagePreviewUrl": "/media/stylemylook/face-shapes/oval.webp",
      "recommendationSupported": true
    }
  ]
}
```

`triangle` is exposed but has no recommendations or illustration source asset.
The frontend groups `triangle` with `heart` into one combined display card, so
the selection UI shows six choices while preserving both backend records.

### `POST /catalogue/face-shape/detect`

Accepts `multipart/form-data` with an `image` field containing one JPG, PNG,
or WebP portrait. Detection runs server-side with MediaPipe Face Landmarker and
returns an estimated shape using the same landmark ratios as the frontend
classifier.

```json
{
  "faceShape": "oval",
  "metrics": {
    "lengthRatio": 1.0248,
    "jawToCheekRatio": 0.7984,
    "foreheadToCheekRatio": 1.0127
  }
}
```

The estimate is advisory. Clients should keep manual face-shape selection
available. Missing/invalid images and photos without exactly one face return a
`400` validation error; if the server model or runtime is unavailable, the
endpoint returns `503` with code `service_unavailable`.

The model is stored at `Backend/catalogue/data/face_landmarker.task`. Set
`FACE_LANDMARKER_MODEL` to override its path.

### `GET /catalogue/hairstyles`

Query parameters:

| Parameter | Description |
| --- | --- |
| `page` | Positive integer, default `1` |
| `pageSize` | `1`-`100`, default `20` |
| `faceShape` | Shape code such as `oval` |
| `q` | Name, description, or category search |
| `maintenance` | Exact maintenance label |
| `hairLength` | Exact hair length label |

### `GET /catalogue/beards`

Same pagination and filtering behavior, with `beardLength` instead of
`hairLength`.

### `GET /catalogue/hairstyles/{slug}`

### `GET /catalogue/beards/{slug}`

Optional query parameter: `faceShape`. Returns the recommendation and media set
for that shape when available.

Summary and detail payloads preserve the existing frontend camelCase contract:
`imageUrl`, `recommendationId`, `sourceIds`, `faceShapes`, `access`, and the
`media` object.

### `GET /catalogue/recommendations?faceShape=oval`

Returns:

```json
{
  "faceShape": "oval",
  "hairstyles": [],
  "beards": [],
  "counts": {"hairstyles": 8, "beards": 8}
}
```

Supported shapes return eight rows per style type. `triangle` returns `400`
until its recommendations are enabled.

### `GET /catalogue/celebrities`

Returns both a flat list and shape groups:

```json
{
  "results": [
    {
      "id": "1",
      "slug": "ryan-gosling",
      "name": "Ryan Gosling",
      "faceShape": "oval",
      "imageUrl": "/media/stylemylook/celebrities/ryan-gosling.webp",
      "imagePreviewUrl": "/media/stylemylook/celebrities/ryan-gosling_abc123.webp",
      "sortOrder": 0,
      "data": {}
    }
  ],
  "shapes": [
    {
      "id": "oval",
      "name": "Oval",
      "description": "Balanced proportions...",
      "celebrities": []
    }
  ]
}
```

### `GET /catalogue/site-assets`

Returns a flat `results` list and an `assets` map keyed by stable asset key:

```json
{
  "results": [
    {
      "key": "site.logo",
      "label": "Logo",
      "kind": "brand",
      "imageUrl": "/media/stylemylook/site/site-logo.png",
      "imagePreviewUrl": "/media/stylemylook/site/site-logo.webp",
      "sortOrder": 0,
      "data": {}
    }
  ],
  "assets": {
    "site.logo": {
      "key": "site.logo",
      "imageUrl": "/media/stylemylook/site/site-logo.png"
    }
  }
}
```

Known keys include `site.logo`, `site.loader`, `home.hero`,
`hairstyle.texture.*`, `output.*`, and `legacy.*`.

## Media Delivery

### `GET /catalogue/media/{mediaId}/front`

### `GET /catalogue/media/{mediaId}/side`

### `GET /catalogue/media/{mediaId}/back`

Returns the optimized WebP file, falling back to the original image.

- Free style media is returned through public media URLs.
- Locked premium media returns `401` for anonymous requests and `403` for signed
  in users who have not purchased that exact card.
- A card entitlement unlocks only its `recommendationId` + `type` pair. The same
  style for another face shape, or any other premium card, stays locked.
- Staff users can access all views.
- Responses use `Cache-Control: private` for premium media.

Original style files are stored outside `MEDIA_ROOT` and cannot be fetched from
`/media/`. The `/media/stylemylook/protected/` namespace is explicitly denied by
the public media route.

Premium payloads include a public `media.preview` URL for cards. When unlocked,
`media.front`, `media.side`, and `media.back` point to protected API routes. The
frontend must fetch protected routes with the Bearer token and render the
resulting blob URL. PDF/print export preloads protected images as data URLs.

## Premium Billing

### `GET /premium/packs`

Returns active pricing configurations with server-controlled price data. Cards
are purchased individually from the recommendation card itself; the pack list is
pricing metadata, not a catalogue-wide unlock.

```json
{
  "results": [
    {
      "id": "oval-complete",
      "slug": "oval-complete",
      "name": "Oval Complete",
      "description": "",
      "price": {"amount": 49900, "currency": "INR", "display": "₹499.00"},
      "faceShapes": ["oval"],
      "includes": [],
      "active": true
    }
  ]
}
```

### `GET /me/entitlements`

Requires Bearer auth. Returns active entitlements.

### `POST /payments/razorpay/orders`

Requires Bearer auth. Body:

```json
{
  "recommendationId": "hair-square-crew-cut",
  "type": "hairstyle"
}
```

Optional `Idempotency-Key` header. Returns `201` for a new order or `200` for an
idempotent replay. The server resolves the card, face shape, pack, amount, and
currency from the database; client-supplied price, face shape, pack, and access
flags are ignored. `type` must be `hairstyle` or `beard`.

The response includes the resolved `card` with `recommendationId`, `type`,
`name`, `faceShape`, `packId`, and `price`.

### `POST /payments/razorpay/verify`

Requires Bearer auth.

```json
{
  "razorpayOrderId": "order_...",
  "razorpayPaymentId": "pay_...",
  "razorpaySignature": "..."
}
```

Returns the order and active entitlement.

### `POST /payments/razorpay/webhook`

Razorpay signature protected. This is the authoritative reconciliation path and
is idempotent by event ID.

### `GET /payments/orders/{orderId}`

Requires Bearer auth. Returns only the current user's order.

## Local Media Migration

```bash
cd Backend
.venv/Scripts/python.exe manage.py migrate
.venv/Scripts/python.exe manage.py migrate_frontend_images --report ../MEDIA_MIGRATION_REPORT.json
```

The command is idempotent:

- Resolves existing legacy URLs and folder names deterministically.
- Copies originals into protected storage.
- Generates optimized WebP and preview derivatives.
- Seeds face-shape images, celebrities, and site assets.
- Records source paths and SHA-256 hashes.
- Does not delete frontend source assets.

Useful flags:

```text
--dry-run
--force
--asset-root <path>
--frontend-root <path>
--report <json-path>
```

## Media Environment

```env
MEDIA_ROOT=
PROTECTED_MEDIA_ROOT=
PUBLIC_MEDIA_BASE_URL=
IMAGE_MAX_UPLOAD_BYTES=15000000
IMAGE_OPTIMIZED_MAX_EDGE=1600
IMAGE_PREVIEW_MAX_EDGE=640
IMAGE_OPTIMIZED_QUALITY=82
IMAGE_PREVIEW_QUALITY=74
```

Blank media roots default to `Backend/media` and `Backend/protected_media`.

## Admin

Django admin is served at `/admin/` with the trailing slash. The custom user
model uses email as the login field. Image upload fields, previews, migration
audit data, celebrities, site assets, catalogue records, packs, entitlements,
orders, and webhook events are managed from admin.

Admin can access premium media through the protected API route. Normal users
require an active entitlement for the exact `recommendationId` + `type` card they
are viewing.

## Tests

```bash
cd Backend
.venv/Scripts/python.exe manage.py check
.venv/Scripts/python.exe manage.py test
```

```bash
cd Frontend
npm test
npm run build
```
