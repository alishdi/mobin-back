# Homepage Admin API Fixes

## Banner: `POST /api/v1/admin/home/banner`

- The DTO now accepts the known legacy/shared-editor fields that may be included in a full admin form submission (`name`, `location`, `quote`, `rating`, `number`, `section`, `step`, `icon`, `eyebrow`, `subtitle`, `description`, `logo`, `url`) and read-only response metadata (`_id`, `createdAt`, `updatedAt`).
- These compatibility-only fields are accepted for transport compatibility and are **not** persisted to `HomeBanner`.
- The global `ValidationPipe` remains strict (`whitelist: true`, `forbidNonWhitelisted: true`). Arbitrary unknown fields are still rejected.
- The persisted banner fields remain `slug`, `image` (legacy alias), `desktopImage`, `mobileImage`, `alt`, `title`, `link`, `order`, and `isActive`.

## Media: `POST /api/v1/admin/home/media`

- Added a typed DTO for the shared homepage editor payload.
- `slug`, `name`, and an image path (`logo` or legacy alias `image`) are required.
- `url`/`link` is optional because seeded media-logo records are allowed to be logo-only and the existing seed data uses an empty URL.
- Absolute HTTP(S) URLs and application-relative paths are accepted; unsafe or unknown protocols are rejected.
- The exact image path supplied by the administrator is stored unchanged. The backend does not rewrite `.jpg`, `.jpeg`, `.png`, `.webp`, or other supplied suffixes to `.svg`.
- Read-only metadata and known unrelated shared-editor fields are accepted but ignored during persistence. Arbitrary unknown fields remain rejected.

## Seed correction

- The default Asr Iran media logo path is now `/content/media/asr-iran.jpg`.
- Existing records are migrated from the old hard-coded `/content/media/asr-iran.svg` path only when the stored value is still exactly that default. An administrator-customized logo path is not overwritten.

## Verification performed

- TypeScript syntax transpilation passed for the changed controller, DTOs, and content seed migration.
- A full NestJS build and live HTTP/database tests must still be run in the target environment (`yarn build`) before production deployment.

## Regression requests

### Banner

```http
POST /api/v1/admin/home/banner
Content-Type: application/json
Authorization: Bearer <admin-token>
```

```json
{
  "slug": "homepage-main-banner",
  "title": "فروش اقساطی خودرو با تحویل فوری",
  "alt": "فروش اقساطی خودرو با تحویل فوری و اقساط تا ۷۲ ماه",
  "link": "/content/خرید-اقساطی-خودرو",
  "order": 1,
  "image": "/mobin-home-hero.webp",
  "desktopImage": "/mobin-home-hero.webp",
  "mobileImage": "/uploads/homepage-main-banner-mobile.webp",
  "isActive": true
}
```

The admin may send the full GET object too; known legacy and read-only fields are ignored.

### Media logo

```http
POST /api/v1/admin/home/media
Content-Type: application/json
Authorization: Bearer <admin-token>
```

```json
{
  "slug": "asr-iran",
  "name": "عصر ایران",
  "logo": "/content/media/asr-iran.jpg",
  "url": "",
  "order": 1,
  "isActive": true
}
```

Expected persisted `logo`: `/content/media/asr-iran.jpg`.
The `url` field may be empty.
