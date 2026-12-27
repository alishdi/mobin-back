# Mobin Khodro Backend – Homepage & Branches API

Base URL: `/api/v1`

## Homepage

### `GET /home`
Returns the homepage payload in one request:

- `content.intro`: CMS page with slug `homepage-intro`.
- `content.purchaseGuide`: CMS page with slug `homepage-seo-bottom`, including the three structured purchase steps, its `image` field, and a `link` to `/content/خرید-اقساطی-خودرو`.
- `banners`: active homepage banners, including `desktopImage` and `mobileImage`.
- `testimonials`, `media`, `features`, `benefits`.

### `GET /home/content`
Returns only the two CMS content sections described above.

The homepage content is edited through the existing authenticated CMS endpoints:

- `GET /api/v1/admin/content?type=page`
- `POST /api/v1/admin/content`
- `PATCH /api/v1/admin/content/:id`

The two homepage slugs are `homepage-intro` and `homepage-seo-bottom`. Both are inserted by `seed:content` only when missing, so later CMS edits are preserved. `steps` is an optional array of `{ title, description, order }` objects. The second section's `image` is returned by the homepage API; it uses the homepage guide image first and falls back to the image on the linked `خرید-اقساطی-خودرو` CMS page. The image for this editorial card is intentionally left empty until its dedicated artwork is supplied; the mobile hero artwork is not incorrectly reused as the purchase-guide thumbnail. Its `link` can be edited in the CMS; the default points to `/content/خرید-اقساطی-خودرو`.

## Homepage banner slider

### Public

`GET /api/v1/home/banner`

Each banner in `data.banners[]` from `GET /api/v1/home` (or in `data[]` from `GET /api/v1/home/banner`) returns:

- `desktopImage`: desktop artwork path, for example `/uploads/banner-desktop.webp`.
- `mobileImage`: mobile artwork path, for example `/uploads/banner-mobile.webp`; falls back to the desktop image when omitted.
- `image`: backward-compatible alias of `desktopImage` for older clients.
- `slug`, `alt`, `title`, `link`, `order`, `isActive`.

The image paths are relative to the backend host. The server exposes the `uploads/` directory publicly under `/uploads/`. The seed includes `/uploads/homepage-main-banner-mobile.webp` as the supplied mobile artwork. The desktop field retains the previous desktop asset path `/mobin-home-hero.webp`; replace it from the admin panel when the final desktop artwork is supplied.

### Admin (requires `home_banner:manage` or `slider:manage`)

- `GET /api/v1/admin/home/banner`
- `POST /api/v1/admin/home/banner`
- `DELETE /api/v1/admin/home/banner/:id`

Example POST body:

```json
{
  "slug": "installment-campaign-01",
  "desktopImage": "/uploads/home-banner-desktop.webp",
  "mobileImage": "/uploads/home-banner-mobile.webp",
  "alt": "فروش اقساطی خودرو با تحویل فوری",
  "title": "فروش اقساطی خودرو",
  "link": "/content/خرید-اقساطی-خودرو",
  "order": 1,
  "isActive": true
}
```

For compatibility, the old `image` property is still accepted and returned. If only `image` is supplied, it is used for both desktop and mobile.

### Uploading banner files

Upload each image first, separately, using the authenticated multipart endpoint:

`POST /api/v1/admin/media/image`

- Content-Type: `multipart/form-data`
- File field name: `file`
- Maximum file size: 8 MB
- Accepted MIME types: JPEG, PNG, WebP, GIF
- Required permission: one of `media:upload`, `home_banner:manage`, or `slider:manage` (the upload controller also accepts the other content-management upload permissions).

The uploaded file is stored on disk in `<backend-project-root>/uploads/` and is publicly served as `/uploads/<generated-filename>`. The upload response contains a `url`; copy that value into the banner save request. The `uploads/` directory is created automatically at server startup and must be persisted/backed up in production.

Example upload response (simplified standard API response envelope):

```json
{
  "success": true,
  "statusCode": 201,
  "message": "عملیات با موفقیت انجام شد",
  "data": {
    "url": "/uploads/1766740000000-a1b2c3d4e5f6.webp",
    "filename": "1766740000000-a1b2c3d4e5f6.webp",
    "size": 183156,
    "mimetype": "image/webp"
  }
}
```

Then call `POST /api/v1/admin/home/banner` with the returned URLs:

```json
{
  "slug": "installment-campaign-01",
  "desktopImage": "/uploads/desktop-file.webp",
  "mobileImage": "/uploads/mobile-file.webp",
  "alt": "شرایط فروش اقساطی مبین خودرو",
  "title": "فروش اقساطی خودرو",
  "link": "/content/خرید-اقساطی-خودرو",
  "order": 1,
  "isActive": true
}
```

The upload endpoint is documented in Swagger under **Media Upload** and can be tested at `/api/docs`.

## Branches

### Public

- `GET /api/v1/branches` – active branches, ordered by `order`.
- `GET /api/v1/branches/:slug` – one active branch.
- Optional filters: `?city=تهران` and `?province=تهران`.

### Admin CRUD (requires `branch:manage`)

- `GET /api/v1/admin/branches` – all branches, including inactive.
- `POST /api/v1/admin/branches` – create.
- `PATCH /api/v1/admin/branches/:id` – partial update.
- `DELETE /api/v1/admin/branches/:id` – delete.

Branch fields: `slug`, `name`, `city`, `province`, `address`, `phone`, `secondaryPhone`, `mapUrl`, `latitude`, `longitude`, `workingHours`, `description`, `order`, `isActive`.

The seed includes these initial records:

| شعبه | شهر | تلفن | نقشه |
|---|---|---|---|
| قیطریه | تهران | `021-78118` | لینک نقشه آنلاین |
| پونک | تهران | `021-48280` | لینک نقشه آنلاین |
| البرز | کرج | `026-33113` | لینک نقشه آنلاین |

Each seeded branch has a Google Maps search URL in `mapUrl` and a short description. The site should render/use this live map link rather than a static map image. Working hours and latitude/longitude remain empty/null because they were not provided in the supplied branch references; no unverified hours or coordinates are fabricated.

No static map-image upload is used for branches. `mapUrl` is the navigation link to the live map. The generic media upload endpoint remains available for other website media.

## Retired loan page

The dedicated `وام خودرو` page and `/content/loan-calculator` footer link are removed by the seed migration. Informational editorial articles are not deleted.

## Deploy / seed

The archive intentionally does not include `.env`, `node_modules`, or stale compiled `dist` output. Preserve your current production `.env` file. For a fresh local setup, copy `.env.example` to `.env` and set real credentials.

```bash
npm ci
npm run build
npm run seed:all
npm run start:prod
```

If the super-admin and catalog are already seeded, the focused idempotent migrations are:

```bash
npm run seed:catalog
npm run seed:content
```

`seed:content` initializes the three branch records if absent, adds Google Maps search links when those fields are empty, removes the obsolete `mapImage` field from existing seeded branch records, corrects the old Alborz city label from `عظیمیه` to `کرج`, backfills the supplied mobile banner when the old default is still present, expands the untouched default Contact Us page with full branch addresses and phone numbers, adds structured homepage purchase steps when missing, and removes the retired loan page. Existing non-empty administrator-managed map links, banner, and description values are preserved. The mobile banner artwork is bundled at `uploads/homepage-main-banner-mobile.webp`; the desktop slot keeps the previous `/mobin-home-hero.webp` asset until a new desktop-specific image is uploaded. `seed:catalog` removes the retired loan-calculator link from existing footer records without overwriting other footer customizations.

Swagger: `/api/docs`


## Homepage CMS compatibility correction (2026-12-27)

- `POST /api/v1/admin/home/banner` accepts the known shared-editor fields and GET response metadata, but persists only banner-specific fields. Unknown properties remain rejected by the global validation pipe.
- `POST /api/v1/admin/home/media` accepts logo-only media records; `url`/`link` is optional. The exact `logo`/`image` path is persisted without extension rewriting.
- The Asr Iran default seed path is `/content/media/asr-iran.jpg`; the seed only migrates the old untouched `.svg` default and preserves administrator-customized paths.
- See `HOMEPAGE_ADMIN_FIX.md` for details.
