# StyleMyLook API Integration Contract

Status: Phase B baseline  
Version: `v1`  
Base path: `/api/v1`  
Audience: Django backend implementers and future frontend integration work

This contract is derived from the actual frontend audit in `Backend/FRONTEND_INTEGRATION_AUDIT.md`. It is not a copy of the legacy Node API in `Frontend/src/server.mjs`.

## 1. Contract Principles

1. **Frontend compatibility first.** Preserve the frontend's face-shape IDs, style slugs, source IDs, field names, and asset URLs.
2. **No frontend changes in the backend phase.** The current React app keeps using bundled data and localStorage until a separate integration phase.
3. **Camel-case JSON.** Public JSON uses `camelCase`, matching the current data objects. Django internals may use `snake_case`.
4. **Stable source IDs.** Every style and shape recommendation must expose the legacy frontend ID so existing `forme-favorites` entries remain resolvable.
5. **Server-side authorization.** Never trust a client-provided premium, purchased, owner, amount, or entitlement value.
6. **Server is authoritative for money.** Prices, currency, order amounts, payment status, and entitlement grants are determined server-side.
7. **Backward-safe content import.** Import the complete current datasets; do not delete, rename, or fabricate content or assets.
8. **No secrets in responses.** Razorpay secrets, JWT signing keys, payment signatures, and password material must never appear in API output.

## 2. General Conventions

### 2.1 Media URLs

- Default response format is a root-relative URL, e.g. `/assest/Hairstyles/Oval/Classic%20Taper/Front.png`.
- The server may instead return absolute URLs under a configured `PUBLIC_MEDIA_BASE_URL`.
- Existing data uses `/assets/` for hairstyles; the API must return the actual resolved `/assest/` path.
- Missing assets must be `null`, not an empty string or a fabricated URL.
- URLs must preserve spaces as percent-encoded values.

### 2.2 Identifiers

Three identifiers are relevant:

| Field | Meaning |
| --- | --- |
| `slug` | Stable browse/detail URL key, e.g. `crew-cut` |
| `recommendationId` | Current frontend row ID for a style/face-shape pair, e.g. `hair-square-crew-cut` or `square-short-boxed` |
| `sourceIds` | All current frontend row IDs that map to one unique style |

Saved guides must be keyed by `(recommendationId, type)` to match current localStorage behavior. `slug` is for navigation. Database numeric primary keys must not be exposed as the public saved-guide identity.

### 2.3 Timestamps

Use ISO 8601 UTC strings, e.g. `2026-11-13T12:00:00Z`.

### 2.4 Pagination

List endpoints accept:

```text
?page=1&pageSize=20
```

Rules:

- `page` defaults to `1`.
- `pageSize` defaults to `20`, maximum `100`.
- Invalid values return `400`.
- Response shape:

```json
{
  "results": [],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 0,
    "next": null,
    "previous": null
  }
}
```

### 2.5 Errors

All errors use the legacy-compatible shape:

```json
{
  "error": {
    "code": "invalid_request",
    "message": "Human-readable summary.",
    "fields": {
      "faceShape": ["Unknown face shape."]
    }
  }
}
```

`fields` is optional and only present for validation errors.

Error codes:

| HTTP | Code | Use |
| --- | --- | --- |
| 400 | `invalid_request` | Invalid payload, query, or ID |
| 401 | `authentication_required` | Missing/expired access token |
| 403 | `permission_denied` | Authenticated but not allowed |
| 404 | `not_found` | Unknown style, recommendation, order, or pack |
| 409 | `conflict` | Duplicate account, duplicate payment event |
| 429 | `rate_limited` | Login/payment abuse limit |
| 500 | `server_error` | Unexpected failure |
| 503 | `service_unavailable` | Razorpay or dependency unavailable |

Validation errors may also be returned by DRF, but must be normalized to this envelope at the API boundary.

### 2.6 Authentication

- JWT bearer access token in `Authorization: Bearer <access>`.
- Access tokens are short-lived; refresh tokens are longer-lived and rotated.
- Public catalogue endpoints allow anonymous access.
- Detail endpoints optionally accept a token to compute premium access.
- Account/payment endpoints require authentication.
- Email/password registration, login, refresh, and logout are the v1 auth surface.

### 2.7 CORS and CSRF

- CORS is restricted to explicitly configured frontend origins.
- No wildcard origin in production.
- JWT is sent in the `Authorization` header; do not rely on cookies for API auth.
- Razorpay webhook is unauthenticated at the HTTP level but signature-verified.
- Webhook raw body bytes must be preserved for signature verification.

### 2.8 Idempotency

Payment creation and webhook handling must be idempotent.

- Order creation accepts `Idempotency-Key`.
- Repeating the same key with the same user/pack returns the same order.
- Repeating a webhook event must not grant duplicate entitlements or duplicate payments.

## 3. Domain Objects

### 3.1 FaceShape

```json
{
  "id": "oval",
  "name": "Oval",
  "description": "Balanced proportions with a slightly narrower jaw than forehead.",
  "illustration": "oval",
  "recommendationSupported": true
}
```

Rules:

- IDs: `oval`, `round`, `square`, `heart`, `diamond`, `oblong`, `triangle`.
- `triangle` must be returned with `recommendationSupported: false` until content exists.
- The six supported shapes have a 1:1 frontend identity.
- Do not normalize `oblong` to `rectangle`; UI labels may say "Oblong / Rectangular".

### 3.2 Access

```json
{
  "tier": "free",
  "state": "free",
  "packId": null,
  "previewOnly": false
}
```

Fields:

| Field | Values | Meaning |
| --- | --- | --- |
| `tier` | `free`, `premium` | Product designation |
| `state` | `free`, `locked`, `owned` | Computed access state for this request |
| `packId` | string or null | Premium pricing pack for this card |
| `recommendationId` | string or null | Recommendation card the access applies to |
| `styleType` | `hairstyle`, `beard`, or null | Style type of the card |
| `price` | object or null | Server-owned card price |
| `previewOnly` | boolean | True when full guide fields are withheld |

Interpretation:

- `free` + `free`: full public content, no purchase required.
- `premium` + `locked`: safe preview only.
- `premium` + `owned`: full content for the authenticated owner.
- Staff/admin preview may be full but must not grant public ownership.

### 3.3 StyleSummary

Used by catalogue list and recommendations.

```json
{
  "slug": "crew-cut",
  "type": "hairstyle",
  "name": "Crew Cut",
  "category": "Short classic cut",
  "description": "A clean, structured short cut.",
  "imageUrl": "/assest/Hairstyles/Oval/Crew%20Cut/Front.png",
  "faceShapes": ["oval", "square", "oblong"],
  "maintenance": "Low Maintenance",
  "hairLength": "Short",
  "media": {
    "front": "/assest/Hairstyles/Oval/Crew%20Cut/Front.png",
    "side": "/assest/Hairstyles/Oval/Crew%20Cut/Side.png",
    "back": "/assest/Hairstyles/Oval/Crew%20Cut/Back.png"
  },
  "sourceIds": ["hair-oval-crew-cut", "hair-square-crew-cut", "hair-oblong-crew-cut"],
  "access": {
    "tier": "free",
    "state": "free",
    "packId": null,
    "previewOnly": false
  }
}
```

Notes:

- For beards, `beardLength` replaces `hairLength`.
- `imageUrl` is the hero/reference image currently used by the frontend.
- `media` contains only existing assets; missing views are `null`.
- `sourceIds` is required for resolving legacy local favorites.

### 3.4 StyleRecommendation

Used by the shape-specific consultation.

```json
{
  "recommendationId": "hair-oval-crew-cut",
  "slug": "crew-cut",
  "type": "hairstyle",
  "faceShape": "oval",
  "name": "Crew Cut",
  "category": "Short classic cut",
  "description": "A clean, structured short cut.",
  "imageUrl": "/assest/Hairstyles/Oval/Crew%20Cut/Front.png",
  "media": {
    "front": "/assest/Hairstyles/Oval/Crew%20Cut/Front.png",
    "side": "/assest/Hairstyles/Oval/Crew%20Cut/Side.png",
    "back": "/assest/Hairstyles/Oval/Crew%20Cut/Back.png"
  },
  "whyItSuits": "Shape-specific reason from the recommendation row.",
  "faceShapeAdvice": "Shape-specific barber advice.",
  "maintenance": "Low Maintenance",
  "hairLength": "Short",
  "access": {
    "tier": "free",
    "state": "free",
    "packId": null,
    "previewOnly": false
  }
}
```

Rules:

- `recommendationId` equals the current frontend row `id`.
- A unique style can appear as multiple recommendations with different IDs and different shape-specific rationale.
- Recommendation list responses are summaries; full guide fields are fetched from the detail endpoint.
- `whyItSuits` and `faceShapeAdvice` reflect the selected shape, not another shape.

### 3.5 Hairstyle Detail

The detail response is a flat object compatible with current frontend field names. It may include both merged style data and the selected shape's guidance.

```json
{
  "sourceId": "hair-oval-classic-taper",
  "sourceIds": ["hair-oval-classic-taper", "hair-diamond-classic-taper"],
  "recommendationId": "hair-oval-classic-taper",
  "slug": "classic-taper",
  "type": "hairstyle",
  "name": "Classic Taper",
  "category": "Classic taper cut",
  "description": "A clean short cut.",
  "family": "short",
  "imageUrl": "/assest/Hairstyles/Oval/Classic%20Taper/Front.png",
  "faceShapes": ["oval", "diamond"],
  "faceShape": "oval",
  "compatibility": "Face-Shape Match",
  "maintenance": "Low Maintenance",
  "hairLength": "Short",
  "hairTypes": ["Straight", "Wavy", "Thick"],
  "hairDensity": "Medium to thick",
  "textureCompatibility": "Straight, wavy, or thick hair.",
  "recommendedLengths": {
    "top": "3-5 cm",
    "front": "3-4 cm",
    "sides": "3-9 mm graduated taper",
    "back": "3-12 mm graduated taper",
    "structure": "Short, clean taper",
    "volume": "Low to medium",
    "textureFinish": "Natural matte finish"
  },
  "instructions": {
    "top": "Leave 3-5 cm on top.",
    "texture": "Point-cut lightly.",
    "front": "Cut a short, soft fringe.",
    "finalStyling": "Apply light cream.",
    "sides": "Taper toward the nape.",
    "fade": "Choose a low-to-mid taper.",
    "blending": "Blend the top into the sides."
  },
  "stylingTips": "Towel-dry and use a small amount of cream.",
  "products": ["Light styling cream", "Water-based pomade"],
  "trimmingFrequency": "Every 3-4 weeks",
  "barberInstructions": {
    "sides": "Use a scissor or clipper taper.",
    "fade": "Choose a low-to-mid taper.",
    "back": "Taper the nape cleanly.",
    "blending": "Blend the top into the tapered sides.",
    "hairline": "Keep the hairline natural.",
    "neckline": "Follow the natural neckline.",
    "top": "Leave 3-5 cm on top.",
    "texture": "Point-cut the top lightly.",
    "front": "Cut a short, soft fringe.",
    "finalStyling": "Apply light cream."
  },
  "whyItSuits": "Shape-specific reason.",
  "faceShapeWhy": {
    "oval": "Shape-specific reason.",
    "diamond": "Shape-specific reason."
  },
  "faceShapeAdvice": {
    "oval": "Shape-specific advice.",
    "diamond": "Shape-specific advice."
  },
  "cut": "Leave 3-5 cm on top.",
  "blend": "Blend the top into the sides.",
  "upkeep": "Every 3-4 weeks.",
  "media": {
    "front": "/assest/Hairstyles/Oval/Classic%20Taper/Front.png",
    "side": "/assest/Hairstyles/Oval/Classic%20Taper/Side.png",
    "back": "/assest/Hairstyles/Oval/Classic%20Taper/Back.png"
  },
  "access": {
    "tier": "free",
    "state": "free",
    "packId": null,
    "previewOnly": false
  }
}
```

Rules:

- When `?faceShape=` is absent, use the first face shape in the merged `faceShapes` array, matching current detail-page behavior.
- When `?faceShape=` is present, validate it and return that shape's `whyItSuits` / `faceShapeAdvice`.
- `faceShapeWhy` and `faceShapeAdvice` are maps for backwards-compatible merged detail.
- For locked premium content, only `sourceId`/`sourceIds`, `slug`, `type`, `name`, `category`, `description`, `faceShapes`, `maintenance`, one safe front image, and `access` may be returned. All guide fields must be omitted or `null`; the contract must not send side/back premium media either.
- For owned premium content, return the full object.

### 3.6 Beard Detail

Same conventions as hairstyle detail, using the beard fields:

```text
sourceId, sourceIds, recommendationId, slug, type, name, category, description,
imageUrl, faceShapes, faceShape, compatibility, maintenance, beardLength,
beardDensity, beardTypes[], recommendedLengths{}, barberInstructions{},
careNote, trimmingFrequency, whyItSuits, faceShapeWhy, faceShapeAdvice,
cheekCoverage, growthNote, products[], groomingTips[], cut, blend, upkeep,
media, access
```

Beard media supports `front` and `side`; `back` is not part of the current beard UI.

For beard shape-specific advice, the frontend contract is a single string per selected shape. Return that string in `faceShapeAdvice`. Keep `faceShapeWhy` as a map where available.

### 3.7 Premium Pack

```json
{
  "id": "oval-complete",
  "slug": "oval-complete",
  "name": "Oval Face Complete Guide",
  "description": "Unlock full grooming guidance for oval faces.",
  "price": {
    "amount": 49900,
    "currency": "INR",
    "display": "₹499"
  },
  "faceShapes": ["oval"],
  "includes": ["premium-guides", "all-angle-media"],
  "active": true
}
```

Rules:

- Amounts are integer minor units. Never use floating point.
- Price and currency come from the backend, never from the client.
- Packs are pricing metadata; customers buy individual recommendation cards, not packs.
- `GET /premium/packs` must not expose secrets or internal Razorpay IDs.

### 3.8 Entitlement

```json
{
  "id": "ent_123",
  "packId": "oval-complete",
  "recommendationId": "hair-square-crew-cut",
  "styleType": "hairstyle",
  "faceShapes": ["square"],
  "grantedAt": "2026-11-13T12:00:00Z",
  "source": "razorpay",
  "orderId": "order_abc123",
  "status": "active"
}
```

Entitlements are per user, pack, recommendation card, and style type. A card
entitlement unlocks only that exact `recommendationId` + `styleType` pair.
Authorization must be server-enforced on every premium detail/media request.

## 4. Public Catalogue Endpoints

### 4.1 `GET /api/v1/health`

Purpose: deployment health check.

Response:

```json
{
  "status": "ok",
  "version": "v1"
}
```

No auth. No secrets.

### 4.2 `GET /api/v1/catalogue/face-shapes`

Returns all seven face shapes, with support flags.

Response:

```json
{
  "results": [
    {
      "id": "oval",
      "name": "Oval",
      "description": "Balanced proportions.",
      "illustration": "oval",
      "recommendationSupported": true
    }
  ]
}
```

### 4.3 `GET /api/v1/catalogue/hairstyles`

Query parameters:

| Parameter | Type | Rules |
| --- | --- | --- |
| `faceShape` | string | One of the supported six; unknown -> 400 |
| `q` | string | Case-insensitive name/description/category search |
| `maintenance` | string | Case-insensitive exact match |
| `hairLength` | string | Case-insensitive exact match |
| `page` | int | >= 1 |
| `pageSize` | int | 1..100 |

Response: paginated `StyleSummary` list.

Behavior:

- With `faceShape`, include styles whose `faceShapes` contains that shape.
- Without `faceShape`, return all unique styles.
- Deduplicate by `slug`.
- Sort by name ascending by default.
- Do not return full guide content.

### 4.4 `GET /api/v1/catalogue/hairstyles/{slug}`

Optional query: `faceShape=<id>`.

Response: `Hairstyle Detail`.

Errors:

- invalid shape -> 400;
- unknown slug -> 404 with `not_found`;
- premium locked -> 200 with safe preview and `access.state = "locked"` (not 403), so the frontend can render a purchase prompt.
- Missing image -> `imageUrl: null`, `media.front: null`.

### 4.5 `GET /api/v1/catalogue/beards`

Same query/behavior as hairstyles, using `beardLength` instead of `hairLength`.

### 4.6 `GET /api/v1/catalogue/beards/{slug}`

Same optional `faceShape` behavior as hairstyle detail.

### 4.7 `GET /api/v1/catalogue/recommendations`

Query:

```text
?faceShape=oval
```

Required: `faceShape` must be one of the six recommendation-supported shapes. `triangle` returns 400 `invalid_request`.

Response:

```json
{
  "faceShape": "oval",
  "hairstyles": [],
  "beards": [],
  "counts": {
    "hairstyles": 8,
    "beards": 8
  }
}
```

Each item is a `StyleRecommendation`.

Behavior:

- Return exactly the current eight hairstyle rows and eight beard rows for the shape.
- Preserve frontend row order from the source data unless product explicitly asks for a different order.
- Include shape-specific `whyItSuits` and `faceShapeAdvice`.
- Full guide fields are available through the detail endpoint.
- For premium recommendations, include safe preview only.

### 4.8 Optional future: `GET /api/v1/catalogue/celebrities`

Not required for v1 because celebrity content is static. If implemented, return the seven grouped shape lists and local image URLs. Do not block backend delivery on this endpoint.

## 5. Authentication Endpoints

### 5.1 `POST /api/v1/auth/register`

Request:

```json
{
  "email": "user@example.com",
  "password": "a-strong-password",
  "displayName": "Optional Name"
}
```

Rules:

- Normalize email; enforce uniqueness case-insensitively.
- Validate password strength.
- Do not return password hashes.
- Email verification policy is unresolved. If verification is required, return `202` and do not issue usable tokens until verified. Do not implement a broken half-state.
- Response `201`:

```json
{
  "user": {
    "id": "usr_123",
    "email": "user@example.com",
    "displayName": "Optional Name",
    "createdAt": "2026-11-13T12:00:00Z"
  },
  "access": "jwt-access-token",
  "refresh": "jwt-refresh-token"
}
```

### 5.2 `POST /api/v1/auth/login`

Request:

```json
{
  "email": "user@example.com",
  "password": "a-strong-password"
}
```

Response: same as register, status `200`. Invalid credentials return `401` with a generic message. Rate-limit repeated failures.

### 5.3 `POST /api/v1/auth/refresh`

Request:

```json
{
  "refresh": "jwt-refresh-token"
}
```

Response:

```json
{
  "access": "new-access-token",
  "refresh": "rotated-refresh-token"
}
```

Invalid/revoked/expired refresh -> `401`.

### 5.4 `POST /api/v1/auth/logout`

Authenticated. Request includes the refresh token:

```json
{
  "refresh": "jwt-refresh-token"
}
```

Response: `204`. Blacklist/revoke the refresh token. Access tokens remain valid until expiry; do not claim instantaneous global logout unless implemented.

### 5.5 `GET /api/v1/auth/me`

Authenticated.

Response:

```json
{
  "id": "usr_123",
  "email": "user@example.com",
  "displayName": "Optional Name",
  "createdAt": "2026-11-13T12:00:00Z",
  "entitlements": []
}
```

## 6. Premium Endpoints

### 6.1 `GET /api/v1/premium/packs`

Public. Returns active packs.

Response:

```json
{
  "results": []
}
```

No Razorpay secrets, internal keys, or unapproved prices.

### 6.2 `GET /api/v1/me/entitlements`

Authenticated. Returns active entitlements for the current user only.

```json
{
  "results": []
}
```

Do not accept a user ID from the client.

## 7. Razorpay Payment Endpoints

### 7.1 `POST /api/v1/payments/razorpay/orders`

Authenticated. Header: `Idempotency-Key: <client-generated-unique-key>`.

Request:

```json
{
  "recommendationId": "hair-square-crew-cut",
  "type": "hairstyle"
}
```

Server behavior:

1. Resolve the recommendation by `recommendationId` and `type`; derive its face shape, style, and pricing pack.
2. Validate the card is premium and its pack is active and purchasable.
3. Reject if the user already owns that exact card entitlement (`409`, not a second charge).
4. Compute amount/currency from server-side pack data only.
5. Create a Razorpay order through the server SDK using configured key ID/secret.
6. Persist local order with `pending` status, user, pack, recommendation ID, style type, amount, currency, Razorpay order ID, and idempotency key.
7. Return only public order data needed by checkout.

Response `201`:

```json
{
  "orderId": "order_local_123",
  "razorpayOrderId": "order_abc123",
  "razorpayKeyId": "rzp_test_public_key",
  "amount": 49900,
  "currency": "INR",
  "pack": {
    "id": "oval-complete",
    "name": "Oval Face Complete Guide"
  },
  "card": {
    "recommendationId": "hair-square-crew-cut",
    "type": "hairstyle",
    "name": "Crew Cut",
    "faceShape": "square",
    "packId": "oval-complete",
    "price": {"amount": 49900, "currency": "INR", "display": "₹499.00"}
  }
}
```

Rules:

- `razorpayKeyId` is public; `razorpayKeySecret` is never returned.
- Never accept `amount`, `currency`, `userId`, `faceShape`, `packId`, or access flags as purchase authority from the client.
- The card amount and currency must match the server record.
- If Razorpay is unavailable, return `503`; do not create a fake order.

### 7.2 `POST /api/v1/payments/razorpay/verify`

Authenticated. Used after checkout returns to the app.

Request:

```json
{
  "razorpayOrderId": "order_abc123",
  "razorpayPaymentId": "pay_abc123",
  "razorpaySignature": "hmac-signature"
}
```

Server behavior:

1. Find the local order by `razorpayOrderId` and current user.
2. Verify the signature: HMAC-SHA256 of `"{razorpayOrderId}|{razorpayPaymentId}"` using the Razorpay key secret, compared in constant time.
3. Fetch the order/payment from Razorpay and confirm captured/paid status and amount/currency.
4. Mark the local payment/order paid.
5. Grant the entitlement idempotently.
6. Return the entitlement and order status.

Response `200`:

```json
{
  "order": {
    "id": "order_local_123",
    "status": "paid",
    "amount": 49900,
    "currency": "INR"
  },
  "entitlements": [
    {
      "packId": "oval-complete",
      "recommendationId": "hair-square-crew-cut",
      "styleType": "hairstyle",
      "status": "active"
    }
  ]
}
```

Failure behavior:

- Invalid signature -> `400` `invalid_request`; do not grant access.
- Payment not captured -> `409` or `402`-style domain error within the 4xx `error` envelope; do not grant access.
- Order owned by another user -> `404` (do not disclose).
- Replay with same payment -> idempotent success, no duplicate entitlement.

### 7.3 `POST /api/v1/payments/razorpay/webhook`

Public HTTP endpoint, but authenticated by Razorpay signature.

Headers:

```text
X-Razorpay-Signature: <signature>
Content-Type: application/json
```

Rules:

- Read the raw request body bytes before JSON parsing.
- Verify HMAC-SHA256 with the webhook secret from environment.
- Invalid signature -> `400`; do not process.
- Store the raw event ID/payload for audit.
- Handle at least `payment.captured`, `order.paid`, `payment.failed`, and relevant refund events when refunds are in scope.
- Grant entitlement only after a verified successful/captured event.
- Process idempotently by event ID and payment ID.
- Return `200` quickly after persistence; do not perform slow nonessential work synchronously.

The webhook is the authoritative reconciliation path. The verify endpoint may grant access for good UX, but the webhook must produce the same final state.

### 7.4 `GET /api/v1/payments/orders/{orderId}`

Authenticated. Returns only the current user's order.

```json
{
  "id": "order_local_123",
  "status": "pending",
  "amount": 49900,
  "currency": "INR",
  "packId": "oval-complete",
  "recommendationId": "hair-square-crew-cut",
  "styleType": "hairstyle",
  "createdAt": "2026-11-13T12:00:00Z",
  "paidAt": null
}
```

Another user's order returns `404`.

## 8. Access-Control Matrix

### 8.1 Content access

| Resource | Anonymous | Authenticated, no entitlement | Entitled owner | Staff |
| --- | --- | --- | --- | --- |
| Face shapes | Full | Full | Full | Full |
| Free style summary | Full | Full | Full | Full |
| Free style detail/guide | Full | Full | Full | Full |
| Premium style summary | Safe summary | Safe summary | Safe summary | Safe summary |
| Premium style preview | Front image + summary | Front image + summary | Front image + summary | Front image + summary |
| Premium side/back media | No | No | Yes | Yes |
| Premium full guide | No | No | Yes | Yes |
| Premium saved guide/PDF data | No | No | Yes | Yes |
| Purchase order | No | Yes | Reject duplicate ownership | N/A |
| Entitlements | No | Own only | Own only | Own/admin policy |

### 8.2 Required enforcement

- Authorization is computed from the database, not from query/body flags.
- Do not serialize premium fields and then hide them in the client.
- Locked responses should still be useful: name, category, description, and one safe front image.
- Do not expose premium asset paths in locked responses.
- Free content must remain fully usable without authentication.

## 9. Data Import Contract

### 9.1 Sources

Canonical sources:

```text
Frontend/src/data/hairstyleRecommendations.js
Frontend/src/data/beardRecommendations.js
Frontend/src/data/faceShapes.js
Frontend/src/data/hairstyleImageManifest.js
Frontend/src/data/beardImageManifest.js
Frontend/public/assest/
```

Do not seed from `Frontend/src/seed.mjs`; it contains the unrelated legacy 8/6 catalogue.

### 9.2 Required counts

| Entity | Expected count |
| --- | --- |
| Hairstyle recommendation rows | 48 |
| Beard recommendation rows | 48 |
| Unique hairstyles | 33 |
| Unique beards | 28 |
| Supported recommendation face shapes | 6 |
| Face shapes exposed by guide | 7 |

### 9.3 Import rules

- Import all 48 hairstyle rows and all 48 beard rows.
- Create 33 unique hairstyle records and 28 unique beard records keyed by slug.
- Preserve each recommendation row's frontend `id` as `recommendationId` / `source_id`.
- Preserve all row content; shape-specific rows may repeat shared style data.
- Preserve `faceShapes` arrays.
- Preserve null beard image for `oblong-mutton-chops`.
- Preserve the missing `Round/Undercut with Volume/Front.*` state; do not substitute another image.
- Normalize hairstyle `/assets/` paths to actual `/assest/` paths in API output.
- Do not create triangle recommendations.
- Make import idempotent by source ID/slug. Re-running must not duplicate rows.
- Do not delete frontend files or assets.

### 9.4 ID preservation

Example mapping:

```text
Unique style: crew-cut
Recommendations:
  hair-oval-crew-cut   -> oval
  hair-square-crew-cut -> square
  hair-oblong-crew-cut -> oblong
```

A response for `GET /catalogue/hairstyles/crew-cut?faceShape=square` must use `recommendationId = "hair-square-crew-cut"` and return square guidance. A request without a shape may default to the first row order, matching current detail behavior.

## 10. Frontend Compatibility Notes

1. The API can be built now, but the React app will not call it until a separate integration phase.
2. Keep `forme-favorites` as the current source of truth until a migration is explicitly requested.
3. If favorites sync is added later, use `(recommendationId, type)` to resolve legacy entries and provide a migration path.
4. Do not change `id` semantics in `forme-favorites` without a migration.
5. Preserve root-relative asset URLs to avoid CORS/image issues.
6. The frontend currently uses server-origin-relative image URLs in print documents. A future API media host must allow image loading or return same-origin URLs.
7. The premium UI does not exist. Do not add frontend routes or files in the backend phase.
8. The current PDF path is client-side print. No server PDF endpoint is required in v1; API must provide complete guide data to authorized clients.
9. The `/premium-preview` route is disabled. Treat it as design reference only.
10. SEO metadata and JSON-LD remain frontend concerns unless a later server-rendered SEO phase is approved.

## 11. Legacy Node API Compatibility

The legacy API is not the v1 contract. However, these conventions are intentionally retained:

- camelCase response fields;
- `{ error: { code, message } }` envelope;
- enum validation;
- no password material in responses;
- restrictive same-origin/CORS defaults;
- request size limits and no stack traces.

Do not retain:

- numeric style IDs as public favorite identity;
- the 8/6 seed catalogue;
- `ownerKey` cards as a substitute for authenticated accounts;
- opaque in-memory rate limiting as the production rate-limit design;
- unversioned `/api/*` paths for the new contract.

## 12. Security Requirements

- Store JWT signing keys, Razorpay key secrets, and webhook secrets only in environment variables.
- Never log tokens, passwords, signatures, or full payment payloads containing sensitive data.
- Validate Razorpay signatures with constant-time comparison.
- Use HTTPS in production.
- Restrict CORS to configured origins.
- Enforce request body size limits.
- Rate-limit login, registration, order creation, and verify endpoints.
- Use generic authentication errors to avoid account enumeration.
- Return `404` for another user's orders/entitlements.
- Do not trust `isPremium`, `isPurchased`, `amount`, `currency`, `userId`, or `status` from the client.
- Do not serve premium media through predictable public URLs without authorization if the product requires true paywalling. If assets remain under public `/assest`, document that the paywall is content/API-level, not file-level.

## 13. Required Test Cases

### Catalogue

- Face-shape endpoint returns seven shapes with `triangle` unsupported.
- Hairstyle and beard unique counts are 33 and 28.
- Each of the six shapes returns exactly 8 hairstyle and 8 beard recommendations.
- Recommendation IDs match the frontend source IDs.
- `crew-cut` with `faceShape=square` returns `hair-square-crew-cut` and square advice.
- Hairstyle image URLs resolve to actual `/assest/` paths.
- `oblong-mutton-chops` image is null and does not crash serialization.
- Round Undercut front image remains missing/null; no fabricated substitution.
- Unknown shape returns 400; unknown slug returns 404.
- Pagination limits and validation work.

### Auth

- Register, login, refresh, logout, and `me` work.
- Invalid credentials return generic 401.
- Expired/revoked refresh token fails.
- No password/hash appears in any response.

### Premium access

- Anonymous and unentitled users receive no premium guide fields and no premium side/back media.
- A purchased card unlocks only its exact `recommendationId` + `styleType`.
- Buying the same style for one face shape does not unlock another face shape.
- Buying one style does not unlock another premium card.
- Another user's entitlement does not unlock content.
- Client-supplied premium flags or face-shape/pack values do not change access.
- Locked response does not leak premium asset URLs.

### Payments

- Order amount/currency come from the resolved card's server pack data.
- Client-supplied amount is ignored/rejected.
- Duplicate order attempts are idempotent.
- Invalid Razorpay signature does not grant access.
- Captured/paid verified payment grants exactly one card entitlement.
- Webhook invalid signature is rejected.
- Duplicate webhook delivery does not duplicate entitlements.
- Another user's order lookup returns 404.
- Razorpay secrets never appear in responses or logs.

### Data import

- Two consecutive imports produce identical counts and no duplicates.
- All 48+48 recommendation rows and 33+28 unique styles are present.
- Null/missing assets are preserved.
- No triangle recommendation rows are created.

## 14. Out of Scope for v1

- Server-rendered frontend or SEO migration.
- Moving or renaming the current frontend asset tree.
- Building the premium UI in React.
- Syncing `forme-favorites` to accounts.
- Server-side PDF generation.
- Admin CRUD API replaced by public endpoints; Django admin is sufficient unless a separate admin API is requested.
- Email delivery infrastructure if verification is not yet decided.
- Refund automation unless explicitly added to the payment scope.
- Triangle recommendation content.

## 15. Resolved Product Decisions

1. Premium access is purchased for one `recommendationId` + `styleType` card.
2. Buying a card never unlocks another face shape or style.
3. Existing free guides remain free.
4. Premium pricing is configured in Django admin; the client never supplies the price.
5. Existing pack-level entitlements are migrated to the pack’s face-shape cards.
6. Premium side/back media is served only through the authorized protected-media endpoint; locked views return only a public front preview.
7. `triangle` recommendations remain unsupported until content is added.
8. All prices and currencies must come from configured pack records, never hardcoded values.

Open operational decisions: production CORS/SEO origins, email-verification policy, refunds in scope, and final premium pricing per pack.
