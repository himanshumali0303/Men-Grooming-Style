# StyleMyLook Frontend Integration Audit

Status: Phase A baseline  
Audited: 2026-11-13  
Frontend root: `Frontend/`  
Backend root: `Backend/` (created after this audit; no backend implementation yet)

## 1. Executive Summary

- The current product is a **React 19 + Vite 8 single-page application** with all grooming content bundled at build time.
- The React application makes **no HTTP API calls**. There is no `fetch`, Axios, or XMLHttpRequest usage in `Frontend/src`.
- The only client persistence is `localStorage`:
  - `forme-favorites` stores saved hairstyle/beard guides.
  - `stylemylook-config` stores the last selected consultation configuration.
- Barber-guide "PDFs" are generated client-side by opening an HTML document and calling `window.print()`.
- A legacy Node/SQLite API exists in `Frontend/src/server.mjs`, but the React app never calls it. It has a different, much smaller catalogue than the React app and must not be used as the Django seed source.
- No authentication, account, premium entitlement, purchase, Razorpay, or locked-content UI is active. A premium page exists in source but its route is commented out.
- The six recommendation face shapes are `oval`, `round`, `square`, `heart`, `diamond`, and `oblong`. The static face-shape guide and celebrity gallery also expose an unsupported seventh shape, `triangle`.
- All current grooming content is publicly rendered and printable. A premium layer must therefore default existing imported content to free unless product explicitly designates premium packs.
- The Django backend should preserve the frontend's public field names, slugs, source IDs, face-shape IDs, guide fields, and asset URLs. Do not migrate the frontend in this phase.

## 2. Runtime and Build

| Item | Current value |
| --- | --- |
| UI framework | React 19.3.x |
| Build tool | Vite 8.3.x |
| Router | React Router DOM 7.18.x |
| Styling | Handwritten CSS + utility classes + Tailwind CDN |
| Icons | `lucide-react` |
| Face analysis | MediaPipe Tasks Vision + TensorFlow/face-api packages |
| Face model URL | `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm` |
| Site base URL config | `VITE_SITE_URL` |
| Dev command | `npm run dev` |
| Production build | `npm run build` |
| Tests | `npm test` = Node test runner, 40 tests at last verified run |
| Build result | Passed; Vite emitted an existing warning about a chunk larger than 500 kB |

The backend must not assume the legacy Node server is the frontend host in production. The React application is currently built as static files, while `npm start` starts the legacy Node application.

## 3. Route Map

Routes are defined in `Frontend/src/App.jsx`.

| Path | Rendered component | Backend relevance |
| --- | --- | --- |
| `/` | `FindMyStyle` | Catalogue + face-shape + guide data |
| `/find-my-style` | `FindMyStyle` | Same |
| `/recommendations` | `FindMyStyle` | Same |
| `/hairstyles` | `Hairstyles` | Hairstyle catalogue |
| `/hairstyles/:slug` | `StyleGuideDetail` (`type="hairstyle"`) | Hairstyle detail + guide |
| `/beard-styles` | `BeardStyles` | Beard catalogue |
| `/beard-styles/:slug` | `StyleGuideDetail` (`type="beard"`) | Beard detail + guide |
| `/face-shapes` | `FaceShapeGuide` | Face-shape guide + celebrity references |
| `/celebrities` | `Celebrities` | Celebrity references |
| `/favorites` | `Favorites` | Local saved guides |
| `/about` | `About` | Static |
| `/contact` | `Contact` | Static |
| `/privacy-policy` | `PrivacyPolicy` | Static |
| `/terms` | `Terms` | Static |
| `/disclaimer` | `Disclaimer` | Static |
| `/face-shape` | Redirect to `/face-shapes` | Compatibility |
| `/photo-analysis` | Redirect to `/` | Compatibility |
| `/barber-instructions` | Redirect to `/hairstyles` | Compatibility |
| `/premium-preview` | Commented out | Not active |
| `*` | `NotFound` | Static |

All routes are nested under `Layout`, which provides the global header, mobile navigation, logo, and main-content anchor. The root route is `FindMyStyle`, not `Home`.

## 4. Catalogue and Content Sources

### 4.1 Canonical React data

| File | Purpose | Count |
| --- | --- | --- |
| `Frontend/src/data/hairstyleRecommendations.js` | Shape-specific hairstyle recommendation rows and full guide content | 48 rows, 8 per shape, 33 unique names/slugs |
| `Frontend/src/data/beardRecommendations.js` | Shape-specific beard recommendation rows and full guide content | 48 rows, 8 per shape, 28 unique names/slugs |
| `Frontend/src/data/styleCatalog.js` | Deduplicates recommendation rows into browseable catalogues by slug | 33 hairstyles, 28 beards |
| `Frontend/src/data/faceShapes.js` | Face-shape metadata | 7 shapes |
| `Frontend/src/data/hairstyleImageManifest.js` | Front/side/back URLs for hairstyle assets | 48 keys |
| `Frontend/src/data/beardImageManifest.js` | Front/side URLs for beard assets | 19 keys |
| `Frontend/src/data/celebrities.js` | Celebrity references by shape | 7 shapes × 4 people |
| `Frontend/src/data/hairstyles.js` | Small legacy demo list | 4 styles, not used by main React pages |
| `Frontend/src/data/beardStyles.js` | Small legacy demo list | 6 styles, not used by main React pages |
| `Frontend/src/utils/recommendationEngine.js` | Legacy filters over the small demo lists | Not used by the active consultation |

### 4.2 Hairstyle dataset facts

- Exactly 48 recommendation rows.
- Exactly 8 rows for each of the six recommendation shapes.
- Exactly 48 unique IDs.
- 33 unique style names and 33 unique slugs after deduplication.
- 11 names appear for more than one shape:
  - Classic Taper (oval, diamond)
  - Textured Quiff (oval, round)
  - Pompadour (oval, round)
  - Crew Cut (oval, square, oblong)
  - Medium Length Layers (oval, heart, oblong)
  - French Crop (oval, oblong)
  - Textured Brush Up (round, square)
  - Textured Crop (square, diamond)
  - Classic Side Part (square, heart, oblong)
  - Medium Length Wavy Layers (square, diamond)
  - Textured Fringe (heart, diamond, oblong)
- Every recommendation row contains all expected guide fields.
- Every `imageUrl` in the 48 rows starts with `/assets/`. The active code rewrites `/assets/` to `/assest/` before rendering.
- All 48 shape/style combinations have asset directories.
- 150 hairstyle files exist across 48 style directories; extensions are 90 `.png` and 60 `.jpg`.
- One genuine missing hero asset: `Round/Undercut with Volume/Front.*` is absent. `Back.png` and `Side.png` exist, plus a generated PNG that is not used by the manifest. The UI placeholder fallback is correct and must not be replaced with a wrong image.

Required hairstyle fields:

```text
family, imageUrl, category, description, maintenance, hairLength,
hairTypes[], hairDensity, textureCompatibility,
recommendedLengths{top, front, sides, back, structure, volume, textureFinish},
instructions{top, texture, front, finalStyling, sides, fade, blending},
stylingTips, products[], trimmingFrequency,
barberInstructions{sides, fade, back, blending, hairline, neckline, top, texture, front, finalStyling},
id, name, type, faceShapes[], compatibility,
faceShapeWhy{}, faceShapeAdvice{}, whyItSuits, cut, blend, upkeep
```

### 4.3 Beard dataset facts

- Exactly 48 recommendation rows.
- Exactly 8 rows for each of the six recommendation shapes.
- Exactly 48 unique IDs.
- 28 unique style names and 28 unique slugs after deduplication.
- 10 names appear for more than one shape; 5-shape examples include Short Boxed Beard, Corporate Beard, and Heavy Stubble.
- `Mutton Chops` for `oblong` has `imageUrl: null`. The UI uses an initials fallback. Preserve the null instead of inventing an image.
- Every recommendation row contains all expected guide fields except the one null image URL.
- Beard asset directory structure is incomplete:
  - 168 shape/style directories exist.
  - Only 55 files exist.
  - Oval and Round have usable Front/Side files for most/all styles.
  - Square, Heart, Diamond, and Oblong contain a few single generated images, not standard Front/Side pairs.
  - `beardImageManifest.js` contains only 19 keys; the other expected combinations fall back to direct `Front.jpg` / `Side.jpg` URLs that often do not exist.
- `BeardAngleMedia` must continue to tolerate missing assets and show a fallback.

Required beard fields:

```text
id, name, faceShapes[], imageUrl, whyItSuits,
beardLength, beardDensity, beardTypes[], maintenance,
barberInstructions{overallLength, cheekLine, neckline, sideburns, jawline,
  chin, moustache, fade, blending, finalDetailing},
careNote, trimmingFrequency, type, category, description, compatibility,
cut, blend, upkeep,
recommendedLengths{overall, cheek, sideburns, jawline, chin, moustache, outline},
cheekCoverage, faceShapeAdvice, growthNote, products[], groomingTips[]
```

### 4.4 Catalogue deduplication semantics

`styleCatalog.js`:

1. slugifies each style name;
2. keeps the first row for a slug;
3. merges `faceShapes` from all rows with that slug;
4. merges `faceShapeWhy` and `faceShapeAdvice` maps;
5. sorts alphabetically by name.

The browse/detail pages use the merged catalogue. The consultation pages use the raw shape-specific recommendation rows.

Consequence: catalogue and consultation are two different views over the same content. The Django API needs to support both:

- unique style detail by slug;
- shape-specific recommendation rows with shape-specific rationale and advice.

### 4.5 Face-shape inconsistency

`faceShapes.js` and `/face-shapes` include:

```text
oval, round, square, oblong, heart, diamond, triangle
```

The active consultation selector in `FindMyStyle.jsx` includes only:

```text
oval, round, square, heart, diamond, oblong
```

There are no triangle recommendation rows, no triangle hairstyle/beard assets, and no triangle face illustration under `public/assest/Face Shape/`. The triangle gallery references exist only in `celebrities.js`.

Backend requirement: expose all seven face shapes for catalogue compatibility, but mark `triangle` as recommendation-unsupported. Do not invent triangle recommendations.

## 5. Active Data Flows and Local Storage

### 5.1 Consultation flow

1. Default active shape is `oval`.
2. User selects one of six shapes or uploads/captures a photo.
3. Face detection runs entirely in the browser and classifies to one of six shapes.
4. Hairstyle rows are filtered by `faceShapes.includes(activeShape)`.
5. Beard rows are filtered the same way.
6. Selecting a card opens the corresponding guide and scrolls to it.
7. Save Guide adds the full selected object to local favorites.
8. Download opens a generated print document.

No photo is uploaded. The privacy page explicitly states photos stay in the browser and are not sent to third parties.

### 5.2 `localStorage` contract

Key: `forme-favorites`

Value: JSON array. Each item is the full selected style object plus:

```json
{
  "faceShape": "oval",
  "savedFaceShapeWhy": "Shape-specific reason string",
  "savedFaceShapeAdvice": "Shape-specific advice string",
  "savedAt": "ISO-8601 timestamp"
}
```

Items are identified by `(id, type)`. `type` is `"hairstyle"` or `"beard"`.

Key: `stylemylook-config`

Value: JSON object:

```json
{
  "faceShape": "oval",
  "styleId": "hair-oval-classic-taper",
  "styleType": "hairstyle",
  "styleName": "Classic Taper",
  "styleCategory": "Classic taper cut",
  "styleImage": "/assets/Hairstyles/TAPER.png",
  "ts": 1760000000000
}
```

Implication: existing favorites reference frontend string IDs. If Django uses numeric primary keys in the public API, saved guides will stop resolving unless the stable source IDs are exposed. Because one unique style can have multiple shape-specific row IDs (for example, three Crew Cut rows), the API must expose both the selected row's `recommendationId` and the style's full `sourceIds` list. The API contract defines that mapping.

### 5.3 My Guides

`Favorites.jsx`:

- reads favorites from `localStorage`;
- enriches each saved item from the bundled dataset using `id` + `type`;
- normalizes shape-specific rationale/advice;
- renders the full guide;
- allows removal;
- supports print/download of the saved guide;
- never calls the backend.

### 5.4 Guide and PDF behavior

Both `BarberGuideCard.jsx` and `BeardGuideCard.jsx`:

- render the full guide on-page;
- build a self-contained HTML print document;
- open it in a new window or hidden iframe;
- call `window.print()`;
- use absolute asset URLs derived from the current origin;
- expose `showSave` and `onSave` props.

On catalogue detail pages, `showSave={false}`. On the consultation page, the Save Guide button writes to local favorites.

There is no server-side PDF endpoint and no PDF library. If Django later owns guide PDFs, it must reproduce all fields listed above. For the initial backend, preserve the client-side print behavior and provide the underlying guide data.

## 6. Existing Content and API Gaps

### 6.1 No frontend API client

Search results across `Frontend/src`:

- no `fetch(...)`;
- no Axios import;
- no XMLHttpRequest;
- no API base URL;
- no token/session handling;
- no login/registration UI;
- no purchase UI.

The only network call outside the app is the MediaPipe WASM/model load from jsDelivr.

### 6.2 Legacy Node API is not the product API

`Frontend/src/server.mjs` and related files implement:

- SQLite via `node:sqlite`;
- `/api/hairstyles`;
- `/api/beards`;
- `/api/recommend`;
- `/api/cards` scoped by `ownerKey`;
- `/api/admin/login`, `/api/admin/me`, `/api/admin/logout`;
- admin CRUD for hairstyles and beards;
- bearer sessions and scrypt password hashing;
- same-origin static serving, 127.0.0.1 binding, no CORS.

It seeds only 8 hairstyles and 6 beards with a much smaller schema. The React application uses 33 unique hairstyles and 28 unique beards with full guide fields. The legacy seed and tests are not a valid Django seed source.

Reusable concepts:

- camelCase JSON responses;
- `{ "error": { "code", "message" } }` error shape;
- same-origin/restrictive CORS posture;
- no password material in responses;
- server-side validation of enums.

Do not reuse:

- the tiny seed catalogue;
- numeric style IDs as public identifiers;
- `ownerKey` cards as the account model;
- bearer opaque sessions instead of the required JWT design.

## 7. Premium, Authentication, and Payment Reality

### 7.1 What exists today

- No auth provider, auth context, protected route, login form, account page, or token storage.
- No active premium route. `StyleMyLookPremium.jsx` exists but its route is commented out.
- No price, plan, entitlement, purchase, or Razorpay code.
- No locked content. Every recommendation and full guide is publicly rendered and printable.
- `FindMyStyle` JSON-LD declares a free `Offer` with price `0` and USD currency. That is SEO metadata, not a product pricing source.

### 7.2 Backend implication

The backend must implement premium enforcement independently of the UI, but must not retroactively lock content that the current frontend treats as free. Recommended default:

- imported existing hairstyle/beard records are `free`;
- premium designation is an explicit data/admin action per style or face-shape pack;
- public list/detail responses expose the computed access state;
- once premium UI is integrated, the same API can return safe previews for locked content.

No premium pack composition, price, currency, or entitlement scope has been supplied. These are product inputs and must not be invented in code. The API contract must allow them to be configured.

## 8. Asset and URL Compatibility

Actual asset root: `Frontend/public/assest/` (spelling is intentional in the repository).

Important paths:

```text
/assest/Hairstyles/{Shape}/{Style}/Front.{png|jpg}
/assest/Hairstyles/{Shape}/{Style}/Side.{png|jpg}
/assest/Hairstyles/{Shape}/{Style}/Back.{png|jpg}
/assest/Beards/{Shape}/{Style}/Front.{png|jpg}
/assest/Beards/{Shape}/{Style}/Side.{png|jpg}
/assest/Face Shape/{OVAL|ROUND|SQUARE|HEART|DIAMOND|OBLONG}.png
/assest/Celebrities/{Shape}/{n}.{webp|jpg|jfif}
/assest/LOGO/logo.png
```

Compatibility rules:

- The React app rewrites `/assets/` to `/assest/`; the API should return the actual final URL or preserve the same rewrite behavior.
- URLs are URL-encoded for spaces, e.g. `/assest/Hairstyles/Oval/Classic%20Taper/Front.png`.
- Do not rename `assest` without changing the frontend.
- Do not move/delete assets during backend setup. A later media migration may copy files to Django MEDIA_ROOT/CDN, but the frontend path contract must remain valid.
- The frontend has no upload endpoint and no user image storage requirement.

## 9. Risks and Integration Decisions

| Risk | Impact | Required handling |
| --- | --- | --- |
| No API client in React | Backend cannot be exercised by current UI | Treat API as contract-first; keep frontend unchanged |
| Local favorites use source string IDs | Numeric Django IDs break saved guides | Expose stable `sourceId` and keep `(sourceId, type)` semantics |
| Catalogue vs recommendation row model | Detail pages use merged style, consultation uses per-shape rows | Model unique styles plus shape-specific guidance |
| Multi-shape styles | Detail page currently uses the first shape for guide copy | Accept `?faceShape=` on detail and return shape-specific guidance; default to first for compatibility |
| Triangle face shape | Present in guide/celebrities, absent from recommendations/assets | Mark unsupported, do not fabricate |
| Hair URL prefix `/assets/` | Direct API URLs would 404 | Normalize to actual `/assest/` URLs |
| Null Mutton Chops image | API contract must allow null | Return `null` and let UI fallback |
| Missing Round Undercut Front | 404 on hero image | Preserve missing state; use frontend placeholder |
| Incomplete beard angles | Manifest covers 19/48; many direct URLs missing | Return only existing URLs or null; UI fallback |
| No premium metadata | Cannot infer paid content | Default imported content free; await product input |
| No production domain | Absolute media/SEO URLs unresolved | Support `PUBLIC_BASE_URL`; prefer root-relative asset URLs |
| Legacy Node README/docs | Could mislead implementation | New Django docs are authoritative for backend |

## 10. Django Backend Implications

Minimum data model implied by this audit:

1. `FaceShape` reference data with stable IDs and support flags.
2. `Hairstyle` unique style keyed by slug/source ID.
3. `BeardStyle` unique style keyed by slug/source ID.
4. Shape-specific recommendation/guidance records for each style/shape pair.
5. Structured guide fields for lengths, instructions, products, and barber instructions.
6. User/account model if JWT auth and entitlements are required.
7. Premium pack/entitlement/order/payment records for Razorpay.
8. Media URL/capability metadata that can represent null/missing assets without breaking the UI.

Seeding requirements:

- import from `hairstyleRecommendations.js` and `beardRecommendations.js`, not `src/seed.mjs`;
- 48 rows each, 33/28 unique styles;
- preserve frontend `id` as `source_id`;
- preserve slug, names, descriptions, face-shape arrays, guide content, and image URLs;
- do not create triangle recommendations;
- do not fabricate missing images;
- make imports idempotent by source ID/slug.

API compatibility requirements:

- public JSON should use camelCase field names matching the frontend datasets;
- return root-relative asset URLs by default;
- preserve six-shape recommendation behavior;
- return full guide fields for free styles;
- for premium styles, return safe previews only unless the authenticated user owns the entitlement;
- never trust a client-provided `isPremium`, `isPurchased`, price, or entitlement flag.

## 11. Open Product Inputs

These items are not answerable from the repository and must not be invented:

- which existing styles or future packs are premium;
- premium pack contents and price;
- currency and tax treatment;
- whether current free guides remain free after launch;
- authentication fields and email-verification policy;
- production domain and allowed CORS origins;
- production media hosting/CDN strategy;
- whether triangle support is planned;
- whether My Guides should sync to accounts in a later phase.

## 12. Audit Acceptance Criteria

Phase A is complete when:

- every active route and content source is identified;
- catalogue/recommendation row counts and IDs are documented;
- local persistence schemas are documented;
- guide/PDF behavior is documented;
- asset coverage and known missing assets are documented;
- legacy Node API differences are documented;
- premium/auth/payment absence is explicitly recorded;
- Django data and API implications are enumerated;
- no frontend files are modified.

## 13. Primary File References

```text
Frontend/package.json
Frontend/vite.config.js
Frontend/src/App.jsx
Frontend/src/main.jsx
Frontend/src/pages/FindMyStyle.jsx
Frontend/src/pages/Favorites.jsx
Frontend/src/pages/Hairstyles.jsx
Frontend/src/pages/BeardStyles.jsx
Frontend/src/pages/StyleGuideDetail.jsx
Frontend/src/pages/FaceShapeGuide.jsx
Frontend/src/pages/Celebrities.jsx
Frontend/src/components/Layout.jsx
Frontend/src/components/BarberGuideCard.jsx
Frontend/src/components/BeardGuideCard.jsx
Frontend/src/components/HairstyleAngleMedia.jsx
Frontend/src/components/BeardAngleMedia.jsx
Frontend/src/components/StyleMyLookPremium.jsx
Frontend/src/data/hairstyleRecommendations.js
Frontend/src/data/beardRecommendations.js
Frontend/src/data/styleCatalog.js
Frontend/src/data/faceShapes.js
Frontend/src/data/hairstyleImageManifest.js
Frontend/src/data/beardImageManifest.js
Frontend/src/data/celebrities.js
Frontend/src/hooks/useFavorites.js
Frontend/src/utils/faceShapeClassifier.js
Frontend/src/server.mjs
Frontend/src/db.mjs
Frontend/src/seed.mjs
Frontend/src/admin-auth.mjs
Frontend/test/recommendations.test.mjs
Frontend/test/api.test.mjs
Frontend/public/assest/
```
