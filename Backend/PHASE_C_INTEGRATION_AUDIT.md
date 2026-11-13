# Phase C Integration Audit

Date: 2026-11-13

## Purpose

This audit establishes the verified backend contract and the remaining frontend gaps before Phase C implementation changes. The Phase C objective is to keep the existing UI and grooming content intact while making the backend the source of truth for catalogue data, face shapes, authentication, premium access, favorites detail loading, and Razorpay checkout.

## Sources Reviewed

- `Backend/API_INTEGRATION_CONTRACT.md`
- `Backend/FRONTEND_INTEGRATION_AUDIT.md`
- `Backend/README.md`
- `Backend/config/urls.py`
- `Backend/catalogue/{urls,views,models,serializers,access}.py`
- `Backend/accounts/{urls,views,serializers,models}.py`
- `Backend/billing/{urls,views,models,serializers,services,razorpay}.py`
- `Backend/common/{exceptions,pagination,views}.py`
- `Backend/config/settings.py`
- Current frontend catalogue, face-shape, favorites, auth, premium, and guide components

## Verified Runtime

The Django development server was started from `Backend` using `.venv/Scripts/python.exe` on `127.0.0.1:8000`. The Vite development server was started on `127.0.0.1:5173`.

| Check | Result | Observation |
| --- | --- | --- |
| `GET /api/v1/health` | 200 | Returns `{"status":"ok","version":"v1"}`. |
| `GET /api/v1/catalogue/face-shapes` | 200 | Returns 7 shapes in order: oval, round, square, oblong, heart, diamond, triangle. Triangle has `recommendationSupported: false`. |
| `GET /api/v1/catalogue/hairstyles?pageSize=100` | 200 | Returns 33 items, 33 unique slugs, pagination total 33. |
| `GET /api/v1/catalogue/beards?pageSize=100` | 200 | Returns 28 items, 28 unique slugs, pagination total 28. |
| `GET /api/v1/catalogue/recommendations?faceShape=<supported>` | 200 | Each supported shape returns exactly 8 hairstyles and 8 beards with 16 unique recommendation IDs. |
| `GET /api/v1/catalogue/recommendations?faceShape=triangle` | 400 | Returns `invalid_request` with `faceShape: This face shape does not have recommendations yet.` |
| `GET /api/v1/catalogue/hairstyles/<slug>?faceShape=oval` | 200 | Returns full guide data, media, shape-specific content, and free access state for the tested free style. |
| `GET /api/v1/catalogue/beards/<slug>?faceShape=oval` | 200 | Returns full guide data, media, shape-specific content, and free access state for the tested free style. |
| Detail with a shape not recommended for that style | 404 | Example: `angular-fringe?faceShape=oval`. Backend intentionally does not substitute another shape. |
| `POST /api/v1/auth/register` | 201 | Returns user, access token, and refresh token. Test user was deleted after the audit. |
| `GET /api/v1/auth/me` | 200 | Returns `id`, `email`, `displayName`, `createdAt`, `entitlements`. |
| `GET /api/v1/me/entitlements` | 200 | New user returns `{"results":[]}`. |
| `GET /api/v1/premium/packs` | 200 | Returns `{"results":[]}`; no active packs exist in the current database. |
| `POST /api/v1/auth/refresh` | 200 | Returns a rotated access/refresh pair. The old refresh token then returns 401. |
| `POST /api/v1/auth/logout` | 204 | Blacklists the supplied refresh token. The rotated refresh token then returns 401. |
| `POST /api/v1/payments/razorpay/orders` with unknown pack | 400 | Returns `invalid_request`; no Razorpay call is attempted for an unknown pack. |
| `POST /api/v1/payments/razorpay/verify` with missing fields | 400 | Returns field errors for all required payment fields. |
| `POST /api/v1/payments/razorpay/webhook` without webhook configuration | 503 | Returns `service_unavailable` because `RAZORPAY_WEBHOOK_SECRET` is empty. |
| `GET /api/v1/payments/orders/<unknown-uuid>` | 404 | Returns normalized not-found envelope. |
| Vite proxy `GET /api/v1/health` and `/catalogue/face-shapes` | 200 | Frontend proxy reaches Django correctly with the current Vite configuration. |
| Vite root page | 200 | Frontend dev server serves the SPA. |

## Catalogue Contract

### Face shapes

Response shape:

```json
{
  "results": [
    {
      "id": "oval",
      "name": "Oval",
      "description": "Balanced proportions with a slightly narrower jaw than forehead.",
      "illustration": "oval",
      "recommendationSupported": true
    }
  ]
}
```

Observed values:

- Seven shapes are returned.
- Order is backend-controlled: oval, round, square, oblong, heart, diamond, triangle.
- `triangle` is present but `recommendationSupported` is `false`.
- The frontend currently has no triangle illustration asset in `Frontend/public/assest/Face Shape/`; triangle must still be displayed from backend data with a clear disabled recommendation state.

### List responses

List items expose these fields:

- `slug`
- `type` (`hairstyle` or `beard`)
- `name`
- `category`
- `description`
- `imageUrl`
- `faceShapes`
- `maintenance`
- `media` (`front`, `side`, `back`)
- `sourceIds`
- `recommendationId`
- `faceShape`
- `access`
- Type-specific length field (`hairLength` or `beardLength`)

Pagination uses `results` and `pagination` with `page`, `pageSize`, `total`, `next`, and `previous`. `pageSize` is capped at 100.

The current frontend `useCatalogueList` requests `pageSize=100`, which returns the complete current catalogue.

### Detail responses

Unlocked detail responses include:

- Identity: `slug`, `type`, `name`, `category`, `description`
- Shape context: `faceShapes`, `faceShape`, `recommendationId`, `sourceId`, `sourceIds`
- Presentation: `imageUrl`, `media`
- Access: `access`
- Guide fields for hairstyles: `compatibility`, `maintenance`, `hairLength`, `hairTypes`, `hairDensity`, `textureCompatibility`, `recommendedLengths`, `instructions`, `stylingTips`, `products`, `trimmingFrequency`, `barberInstructions`, `faceShapeWhy`, `faceShapeAdvice`, `whyItSuits`, `cut`, `blend`, `upkeep`
- Guide fields for beards: `beardLength`, `beardDensity`, `beardTypes`, `recommendedLengths`, `barberInstructions`, `careNote`, `trimmingFrequency`, `faceShapeWhy`, `faceShapeAdvice`, `cheekCoverage`, `growthNote`, `products`, `groomingTips`, `whyItSuits`, `cut`, `blend`, `upkeep`

Locked detail responses omit guide content and expose only the `front` media value. Free styles currently return `access.state: "free"`.

`media.back` may legitimately be `null` for a beard. Missing media must render the existing fallback, not an invented path.

### Shape-specific detail behavior

- `?faceShape=` selects the recommendation and media for that shape.
- If a style is not recommended for the requested shape, the backend returns 404.
- The frontend must not silently substitute another shape for a user-initiated shape-specific link.
- The existing owned-shape retry in `useStyleDetail` is appropriate only when a locked pack grants a different shape; it must not mask ordinary invalid shape requests.

## Access Contract

`access` is always:

```json
{
  "tier": "free",
  "state": "free",
  "packId": null,
  "previewOnly": false
}
```

Valid states are:

- `free`: free content, full guide available.
- `locked`: premium content without an active entitlement for the requested shape; only front media is returned.
- `owned`: premium content covered by an active entitlement for the requested shape; full guide available.

Staff users are treated as owning premium content. This is backend-only behavior and must not be replicated in frontend logic.

## Authentication Contract

- JWT access/refresh tokens are returned by register and login.
- Refresh rotation is enabled and old refresh tokens are blacklisted after rotation.
- `me` returns the current user and active entitlements.
- `/me/entitlements` returns only the current user's active entitlements.
- Auth errors use the normalized envelope:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Authentication credentials were not provided or are invalid."
  }
}
```

Validation errors can include `fields`.

The current frontend stores the session in `stylemylook-session`, refreshes rotated tokens, retries one 401 after refresh, and clears the session when refresh fails.

## Premium and Billing Contract

### Pack scope

`PremiumPack` has:

- `slug`
- `name`
- `description`
- `amount_minor`
- `currency`
- `face_shapes`
- `includes`
- `active`

`serialize_pack` exposes `faceShapes`. Entitlements are lifetime records with no expiry field.

`pack_covers_face_shape` returns true when `pack.face_shapes` is empty. Therefore:

- A pack with `face_shapes: ["oval"]` unlocks premium styles assigned to that pack only when the requested shape is oval.
- The same pack remains locked for another shape.
- A pack with an empty `face_shapes` list unlocks that pack for every shape.

This matches the required selected-face-shape lifetime model only when packs are configured with a specific shape list. The audit found no active pack records in the current database, so this behavior could not be verified through the live purchase flow.

Future premium styles assigned to the same pack and shape will automatically be covered because access is computed at request time from the active entitlement and pack scope.

### Checkout behavior

- Order creation is server-priced; client price input is ignored.
- `packId` accepts an active pack slug or UUID.
- `Idempotency-Key` is supported and scoped to the user.
- The response exposes the public `razorpayKeyId`, order amount, currency, and pack identity.
- Verification checks the order owner, Razorpay signature, fetched payment status, amount, currency, and order ID before granting an entitlement.
- Webhook events are signature-verified and idempotent.
- Payment endpoints require authentication; webhook is public but requires a configured webhook secret.
- No payment secret is exposed to the frontend.

### Current data blockers

- `/premium/packs` returns no results.
- No active `PremiumPack` exists.
- All 61 catalogue styles are currently free.
- Razorpay credentials and webhook secret are empty in the local environment.

As a result, live order creation, actual Razorpay checkout, entitled unlock, other-shape lockout, and post-purchase entitlement refresh remain unverified until test packs and test credentials are configured.

## Current Frontend State

Already implemented:

- Centralized API client with session persistence and refresh handling.
- Auth and premium contexts.
- Catalogue, recommendation, and detail hooks.
- Access badges, locked guide panel, auth dialog, premium dialog, and app dialogs.
- Backend catalogue data in `FindMyStyle`, `Hairstyles`, `BeardStyles`, `FaceShapeGuide`, and `StyleGuideDetail`.
- Favorites backend/local fallback with legacy identifier resolution.
- Backend media resolution and `/assets/` to `/assest/` compatibility mapping.
- Shape-specific links and detail loads.
- Print/PDF handling remains client-side and must not be replaced.

Remaining Phase C gaps:

1. `Frontend/src/data/faceShapes.js` is still a static seven-shape list.
2. `Frontend/src/pages/FindMyStyle.jsx` has a separate static six-shape list and currently omits triangle.
3. `Frontend/src/pages/Hairstyles.jsx` uses the static face-shape list for pills, labels, and the shape index.
4. `Frontend/src/pages/BeardStyles.jsx` uses the static face-shape list for pills and the shape index.
5. `Frontend/src/pages/FaceShapeGuide.jsx` uses the static face-shape list for the guide grid and structured data.
6. `Frontend/src/utils/catalog.js` hard-codes `SUPPORTED_FACE_SHAPES` as six shape IDs and does not derive recommendation support from the backend.
7. There is no shared backend face-shape hook and no shared loading/error state for face shapes.
8. Triangle is not presented as a visible but disabled recommendation option.
9. Existing tests do not cover loading all seven backend shapes or the disabled triangle behavior.

`Frontend/src/components/face-shape/FaceShapeGrid.jsx` and `Frontend/src/utils/recommendationEngine.js` also import the static list, but they are not part of the required four-page integration unless they are reached by current routes. They should not be modified opportunistically.

## Implementation Constraints

- Preserve the existing hero, navigation, cards, recommendations, guides, favorites, print/PDF, theme, typography, spacing, and responsive behavior.
- Use relative API URLs from the existing API client.
- Do not expose Razorpay secrets.
- Do not change backend business rules unless a verified defect is found.
- Keep catalogue order, slugs, IDs, and recommendation ordering from the backend.
- Do not deduplicate by name; backend lists are already unique by slug and backend recommendation rows have unique recommendation IDs.
- Keep triangle visible, disable its recommendation action, and explain that recommendations are coming soon.
- Never call `/catalogue/recommendations?faceShape=triangle`.
- Maintain existing shape-specific links and detail behavior.
- Keep local favorites compatibility and local fallback detail loading unchanged unless needed for the face-shape source change.
- Loading and error states must not block unaffected page content longer than necessary.

## Planned Implementation Scope

1. Add an API-backed face-shape hook that fetches `/catalogue/face-shapes`, preserves backend order, normalizes presentation metadata, and exposes loading/error/reload state.
2. Replace static face-shape lists in the four required pages with the hook result.
3. Present triangle as disabled with an explicit "Recommendations coming soon" treatment.
4. Derive supported recommendation shapes from backend metadata where practical while keeping a safe client fallback against accidental triangle calls.
5. Preserve existing short card copy where required for layout, using backend shapes as the list source and visual metadata keyed by shape ID.
6. Add focused frontend tests for seven-shape loading, triangle disablement, order preservation, and normalization.
7. Run build, frontend tests, backend tests, live catalogue checks, and the required integration matrix.
8. Write `Backend/PHASE_C_INTEGRATION_REPORT.md` with actual results and blocked items.

## Test Readiness

| Required test | Readiness |
| --- | --- |
| Load all seven face shapes from backend | Ready after face-shape hook implementation. |
| Triangle visible but recommendation disabled | Ready after UI implementation. |
| Hairstyles and beards load for every supported shape | Backend verified; requires final UI/API pass. |
| Unique catalogues with no duplicates | Backend verified: 33 hairstyles, 28 beards, unique slugs. |
| Shape-specific detail content | Backend verified for oval hairstyle and beard; needs all-shape smoke pass. |
| Favorites save, list, reopen guide | Implementation present; needs browser/API verification. |
| Print/PDF | Client-side code present; browser execution not yet verified. |
| Signup/login/session persistence/logout | Backend verified; browser session behavior still needs verification. |
| Locked premium visible | UI/backend logic present; live test blocked by no premium packs. |
| Entitled shape unlocks | Blocked by no active packs and no paid styles. |
| Different shape remains locked | Blocked by no active packs and no paid styles. |
| Razorpay test-mode success/cancel/failure | Blocked by missing credentials, webhook secret, and active pack. |
| Entitlement refresh after payment | Blocked by the same missing purchase data. |
| Loading/error states | Implementation present; needs final review. |

## Audit Conclusion

The backend catalogue and auth contracts match the documented integration contract for the currently seeded data. The backend also has a viable lifetime, face-shape-scoped entitlement model. The main remaining implementation work is to replace the frontend's static face-shape data with backend data and add the disabled triangle state without altering existing UI or guide behavior.

Premium and Razorpay live verification must remain marked blocked until the environment has an active test pack, configured test credentials, and a way to run the browser checkout flow.
