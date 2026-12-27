# Mobin Khodro Backend v2 (NestJS)

## اجرای سریع
1. کپی کردن `.env.example` به `.env`:
   ```bash
   cp .env.example .env
   ```
2. بالا آوردن سرویس‌ها با Docker Compose:
   ```bash
   docker compose up -d
   ```
3. نصب وابستگی‌ها:
   ```bash
   npm install
   ```
4. اجرای Seed سوپر ادمین و Seed کاتالوگ (۵ برند داخلی + ۵ برند وارداتی، هر کدام ۵ خودرو، مدل خودرو، شرایط اقساط و محصولات):
   ```bash
   npm run seed:all
   ```
5. اجرای سرور:
   ```bash
   npm run start:dev
   ```

## مسیرهای کلیدی
- Swagger UI: `http://localhost:3000/api/docs`
- مسیرهای ادمین زیر تگ `Admin`: `/api/v1/admin/...`
- API نمایش برند + کل محصولات فعال و موجود + شرایط اقساط:
  `GET /api/v1/catalog/showcase?productType=domestic&brandSlug=فروش-اقساطی-ایران-خودرو`
- لیست صفحات محصول:
  `GET /api/v1/product-pages`
- مسیر صفحه برند یا محصول تکی با اسلاگ فارسی:
  `GET /api/v1/product/:slug`

## Initial content seed

- `yarn seed:content` inserts/updates 10 published articles, 10 published news entries, the existing static pages, and 5 homepage testimonial records.
- The first 3 testimonial records use the customer quotes and image assets currently shown on the public Mobin Khodro homepage.
- Testimonial records 4 and 5 are intentionally inactive placeholders; replace their text and image in the database/admin workflow before publishing them.
- `yarn seed:all` already runs `seed:content` after the super-admin and catalog seeds.
- The catalog seed currently prepares 22 brands and 72 vehicle models with installment plans.

The seed is idempotent: rerunning it updates records by their stable `type + slug` or testimonial `slug` keys rather than creating duplicates.


## MongoDB transactions (required)

This backend uses multi-document MongoDB transactions for external catalog mutations,
price + price-history updates, model creation/relinking, installment-plan writes and
all-or-nothing bulk sync. MongoDB must run as a replica set or sharded cluster.
The application checks the topology during startup and fails fast on standalone MongoDB.

For local Docker development, `docker-compose.yml` starts MongoDB as replica set `rs0`
and initializes it through the healthcheck. Copy `.env.example` to `.env` and use:

```env
MONGO_URI=mongodb://127.0.0.1:27018/mobinkhodro?replicaSet=rs0&directConnection=true
```

If the backend runs inside the same Docker network, use
`mongodb://mongodb:27017/mobinkhodro?replicaSet=rs0`.

**Existing local MongoDB volume:** changing the container command does not automatically
convert an already initialized standalone database into a replica set. Back up data
before changing topology. For an existing volume, initialize the replica set explicitly
or migrate to a replica-set deployment; do not delete the volume as a shortcut.

See `INTEGRATION_API.md` for transaction guarantees and the atomicity acceptance checklist.
