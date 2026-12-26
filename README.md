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
