# Mobin Khodro — External Catalog API

**API version:** 2.3  
**Base URL:** `https://YOUR-DOMAIN/api/v1`  
**Swagger:** `https://YOUR-DOMAIN/api/docs`

## 1. اصل معماری قیمت

برای هر مدل خودرو فقط **یک قیمت اصلی** وجود دارد؛ همان فیلد `price` که بک‌اند برای سایت عمومی ارسال می‌کند.

مدیرعامل از طریق API Key درخواست تغییر قیمت می‌دهد. بک‌اند همان قیمت اصلی را به‌روزرسانی می‌کند؛ بنابراین پس از موفقیت درخواست، قیمت جدید در سایت مبین خودرو نمایش داده می‌شود. هیچ قیمت جداگانه‌ای برای مدیرعامل یا منبع خارجی وجود ندارد.

- قیمت واحد پولی: تومان (`TOMAN`)
- قیمت‌ها عدد صحیح هستند.
- تغییر قیمت از API، پنل ادمین یا همگام‌سازی گروهی همگی روی همان فیلد اصلی انجام می‌شوند.
- هر تغییر واقعی در قیمت، همراه با قیمت قبلی، قیمت جدید، زمان و عامل تغییر در تاریخچه ثبت می‌شود.
- تغییر قیمت به‌تنهایی طرح اقساط را محاسبه یا بازنویسی نمی‌کند؛ در صورت نیاز، طرح اقساط باید جداگانه و با endpoint خودش به‌روزرسانی شود.

## 2. احراز هویت و ساخت کلید

کلید از پنل ادمین مبین خودرو ساخته می‌شود. مقدار خام کلید فقط یک‌بار نمایش داده می‌شود. آن را فقط در سرور مدیرعامل و در Secret Manager یا Environment Variable نگهداری کنید؛ هرگز در مرورگر، JavaScript سمت کاربر، Git یا لاگ قرار ندهید.

در هر درخواست:

```http
X-API-Key: mk_live_REPLACE_WITH_SECRET
```

Scopeهای پیشنهادی برای سرور مدیرعامل:

| Scope | کاربرد |
|---|---|
| `catalog:read` | مشاهده دسته‌بندی، برند، خودرو و مدل |
| `catalog:write` | ایجاد یا ویرایش اطلاعات کاتالوگ و وضعیت |
| `pricing:read` | مشاهده قیمت اصلی و تاریخچه |
| `pricing:write` | تغییر قیمت اصلی نمایش‌داده‌شده در سایت |

برای صرفاً تغییر قیمت، `pricing:write` کافی است. برای جستجو و خواندن مشخصات مدل، `catalog:read` نیز لازم است. برای مشاهده قیمت و تاریخچه، `pricing:read` لازم است.

## 3. دریافت مدل‌ها و قیمت

### دریافت فهرست مدل‌ها

```http
GET /api/v1/external/catalog/models?search=KMC
X-API-Key: mk_live_...
```

نمونه آیتم پاسخ:

```json
{
  "_id": "MODEL_ID",
  "externalCode": "CEO-KMC-J7-1404",
  "title": "KMC J7 اتوماتیک ۱۴۰۴",
  "slug": "kmc-j7-1404",
  "year": 2025,
  "price": 12500000000,
  "currency": "TOMAN",
  "isActive": true,
  "isAvailable": true,
  "brandName": "KMC",
  "productType": "domestic"
}
```

از `externalCode` به‌عنوان شناسه پایدار استفاده کنید. اگر وجود نداشت، `slug` قابل استفاده است.

### دریافت قیمت یک مدل

```http
GET /api/v1/external/catalog/models/{identifier}/price
X-API-Key: mk_live_...
```

نمونه پاسخ:

```json
{
  "ok": true,
  "identifier": "CEO-KMC-J7-1404",
  "price": 12500000000,
  "currency": "TOMAN",
  "updatedAt": "2026-12-26T10:00:00.000Z"
}
```

## 4. تغییر قیمت اصلی سایت

```http
PATCH /api/v1/external/catalog/models/{identifier}/price
Content-Type: application/json
X-API-Key: mk_live_...

{
  "price": 13000000000
}
```

این درخواست قیمت اصلی مدل خودرو را تغییر می‌دهد؛ همان مبلغی که در API عمومی و سایت نمایش داده می‌شود.

نمونه پاسخ:

```json
{
  "ok": true,
  "model": {
    "_id": "MODEL_ID",
    "externalCode": "CEO-KMC-J7-1404",
    "title": "KMC J7 اتوماتیک ۱۴۰۴",
    "slug": "kmc-j7-1404",
    "price": 13000000000,
    "currency": "TOMAN",
    "updatedAt": "2026-12-26T10:05:00.000Z"
  }
}
```

قیمت باید عدد معتبر و غیرمنفی باشد. اگر مقدار جدید با مقدار قبلی برابر باشد، رکورد تاریخچه تکراری ثبت نمی‌شود.

## 5. تاریخچه قیمت

```http
GET /api/v1/external/catalog/models/{identifier}/price-history?page=1&limit=30
X-API-Key: mk_live_...
```

تاریخچه شامل `previousPrice`، `newPrice`، `changedBy`، `source` و `changedAt` است. `limit` حداکثر ۱۰۰ است.

## 6. ایجاد و ویرایش کاتالوگ

تمام مسیرهای این بخش به `catalog:read` یا `catalog:write` نیاز دارند.

- `GET /external/catalog/categories`
- `POST /external/catalog/categories`
- `GET /external/catalog/brands?search=...`
- `POST /external/catalog/brands`
- `GET /external/catalog/cars?search=...`
- `POST /external/catalog/cars`
- `GET /external/catalog/models?search=...`
- `POST /external/catalog/models`
- `PATCH /external/catalog/models/{identifier}`
- `PATCH /external/catalog/models/{identifier}/status`

نوع دسته‌بندی سطح اول فعلی فقط `domestic` و `imported` است. افزودن نوع سطح اول جدید، تغییر جداگانه مدل دامنه محسوب می‌شود.

نمونه ایجاد مدل:

```json
{
  "productType": "domestic",
  "brandName": "KMC",
  "carName": "J7",
  "title": "KMC J7 اتوماتیک ۱۴۰۴",
  "year": 2025,
  "externalCode": "CEO-KMC-J7-1404"
}
```

مدل جدید با قیمت اولیه صفر ایجاد می‌شود؛ سپس قیمت اصلی را با endpoint بخش ۴ تنظیم کنید.

## 7. همگام‌سازی گروهی

```http
POST /api/v1/external/catalog/bulk-sync
X-API-Key: mk_live_...
Content-Type: application/json

{
  "items": [
    {
      "identifier": "CEO-KMC-J7-1404",
      "price": 13000000000,
      "isActive": true,
      "isAvailable": true
    }
  ]
}
```

در این endpoint نیز `price` همان قیمت اصلی سایت است، نه قیمت جداگانه. حداکثر ۱۰۰ آیتم در هر درخواست پذیرفته می‌شود.

**رفتار اتمیک:** ابتدا تمام شناسه‌ها، تکراری نبودن خودروها، صحت مقادیر و یکتایی `externalCode` اعتبارسنجی می‌شوند. سپس تمام تغییرات مدل‌ها و تمام اسناد تاریخچه قیمت داخل یک MongoDB Transaction اجرا می‌شوند. اگر حتی یک آیتم نامعتبر باشد یا هر نوشتن/ثبت تاریخچه‌ای شکست بخورد، کل تراکنش Rollback می‌شود؛ پاسخ موفقیت جزئی وجود ندارد. پاسخ موفق شامل `atomic: true`، تعداد کل و فهرست آیتم‌های اعمال‌شده است.

برای تغییرات قیمت، Scope `pricing:write` و برای وضعیت/اطلاعات کاتالوگ Scope `catalog:write` لازم است. اگر هر آیتم دارای `price` باشد، کلید باید هر دو Scope لازم را داشته باشد.

## 8. طرح اقساط

طرح اقساط جدا از قیمت اصلی است:

```http
PUT /api/v1/external/catalog/models/{identifier}/installment-plan
X-API-Key: mk_live_...
Content-Type: application/json
```

این مسیر فقط برای کلید دارای `catalog:write` در دسترس است. تغییر قیمت اصلی، اقساط را خودکار تغییر نمی‌دهد.

## 9. مسیرهای داخلی پنل ادمین

این مسیرها از JWT ادمین استفاده می‌کنند، نه API Key خارجی:

- `GET /api/v1/admin/catalog/dashboard/stats` — آمار خودروها و مدل‌های فعال؛ مجوز `dashboard:read`
- `GET /api/v1/admin/catalog/pricing/models?search=...` — فهرست مدل‌ها؛ مجوز `price:update`
- `GET /api/v1/admin/catalog/models/{identifier}/price` — قیمت اصلی؛ مجوز `price:update`
- `PATCH /api/v1/admin/catalog/models/{identifier}/price` — تغییر قیمت اصلی؛ مجوز `price:update`
- `GET /api/v1/admin/catalog/models/{identifier}/prices/history` — تاریخچه؛ مجوز `price:update`

## 10. خطاها و امنیت

| HTTP | مفهوم | اقدام |
|---|---|---|
| 400 | داده نامعتبر یا قیمت منفی/غیرعددی | اصلاح درخواست |
| 401 | کلید نامعتبر، غیرفعال، منقضی یا Scope ناکافی | بررسی کلید و Scope |
| 404 | شناسه مدل یافت نشد | دریافت مجدد کاتالوگ |
| 409 | شناسه یا Slug تکراری | رفع تعارض |
| 429 | محدودیت درخواست در لایه زیرساخت | Retry با تأخیر افزایشی |
| 5xx | خطای سرور یا دیتابیس | بررسی نتیجه درخواست و Retry کنترل‌شده |

کلید را در لاگ ذخیره نکنید. برای پیگیری، شناسه درخواست، نام کلید/پیشوند امن، endpoint، زمان و کد پاسخ کافی است.

## 11. نکته سازگاری با نسخه قبلی

در نسخه‌های آزمایشی قبلی، ساختار جداگانه‌ای برای منبع قیمت خارجی اضافه شده بود. این ساختار دیگر در منطق خواندن/نوشتن قیمت استفاده نمی‌شود. قیمت‌های قدیمی آن ساختار به‌صورت خودکار روی قیمت اصلی سایت کپی یا اعمال نمی‌شوند. فیلد قیمت اصلی `CarModel.price` مرجع قطعی قیمت عمومی سایت است. رکوردهای قدیمی منبع قیمت در دیتابیس صرفاً legacy هستند و می‌توانند پس از تهیه Backup و بررسی مستقل پاک‌سازی شوند.

مسیر قدیمی `/models/{identifier}/prices/{source}` صرفاً برای سازگاری موقت نگه داشته شده و هر دو مقدار قدیمی `mobin` و `external` را به همان قیمت اصلی هدایت می‌کند. برای توسعه جدید فقط از `/models/{identifier}/price` استفاده کنید.

## 12. چک‌لیست تحویل

1. Backup دیتابیس تهیه شود.
2. Build بک‌اند و پنل ادمین اجرا شود.
3. یک API Key با `catalog:read` و `pricing:read` و `pricing:write` ساخته شود.
4. با GET، مدل و قیمت فعلی خوانده شود.
5. با PATCH، قیمت تستی تغییر کند.
6. GET مجدد تأیید کند همان قیمت جدید برگردانده می‌شود.
7. API عمومی سایت و صفحه جزئیات خودرو نیز همان قیمت را نمایش دهند.
8. تاریخچه، عامل تغییر و زمان ثبت بررسی شود.
9. داشبورد ادمین تعداد مدل‌های فعال را از دیتابیس و با JWT نشان دهد.


## 13. تغییر وضعیت موجودی و فعال‌بودن مدل

برای ناموجود کردن خودرو بدون غیرفعال‌کردن صفحه/مدل:

```http
PATCH /api/v1/external/catalog/models/{identifier}/status
Content-Type: application/json
X-API-Key: mk_live_...

{
  "isAvailable": false
}
```

برای موجودکردن مجدد، مقدار `isAvailable` را `true` بفرستید. برای فعال/غیرفعال‌کردن خود مدل، فیلد `isActive` قابل ارسال است. حداقل یکی از این دو فیلد باید ارسال شود.

نمونه پاسخ موفق:

```json
{
  "ok": true,
  "model": {
    "_id": "MODEL_ID",
    "isActive": true,
    "isAvailable": false
  }
}
```

پیاده‌سازی وضعیت از به‌روزرسانی اتمیک فیلدهای درخواستی استفاده می‌کند تا اسناد قدیمی کاتالوگ که ممکن است برخی ارتباطات اجباری قدیمی را نداشته باشند، صرفاً به‌خاطر اعتبارسنجی مجدد کل سند مانع تغییر وضعیت نشوند.


## 11. تضمین اتمیک بودن و الزامات MongoDB

عملیات چندسندی زیر در MongoDB Transaction اجرا می‌شوند:

- تغییر قیمت اصلی به همراه ثبت PriceHistory؛
- همگام‌سازی گروهی به‌صورت all-or-nothing؛
- ایجاد برند/خودرو/مدل و به‌روزرسانی ارتباط‌های بین آن‌ها؛
- تغییر مشخصات مدل و ارتباط برند/خودرو؛
- ثبت یا ویرایش طرح اقساط.

عملیات تک‌سندی مانند تغییر وضعیت فعال/موجودی و upsert دسته‌بندی با یک دستور اتمیک MongoDB انجام می‌شوند.

### الزام محیط اجرا

MongoDB باید روی Replica Set یا Sharded Cluster باشد. MongoDB Standalone تراکنش چندسندی را پشتیبانی نمی‌کند. برنامه در زمان راه‌اندازی توپولوژی MongoDB را بررسی می‌کند و اگر تراکنش پشتیبانی نشود، با خطای روشن متوقف می‌شود تا API بدون تضمین اتمیک در دسترس قرار نگیرد.

برای Docker Compose این پروژه، MongoDB با Replica Set با نام `rs0` اجرا و به‌صورت خودکار initiate می‌شود. اگر بک‌اند روی سیستم میزبان اجرا می‌شود، نمونه URI:

```env
MONGO_URI=mongodb://127.0.0.1:27018/mobinkhodro?replicaSet=rs0&directConnection=true
```

اگر بک‌اند داخل همان Docker network اجرا می‌شود:

```env
MONGO_URI=mongodb://mongodb:27017/mobinkhodro?replicaSet=rs0
```

در MongoDB Atlas از URI رسمی کلاستر استفاده کنید و اطمینان حاصل کنید کلاستر از transaction پشتیبانی می‌کند.

### رفتار در خطا و هم‌زمانی

- خطای هر مرحله در تراکنش باعث Abort و Rollback همه تغییرات همان عملیات می‌شود.
- قیمت با شرط مقدار قبلی به‌روزرسانی می‌شود؛ اگر هم‌زمان قیمت تغییر کرده باشد، درخواست به‌جای overwrite خاموش با خطای تعارض رد می‌شود.
- درخواست bulk دارای identifier تکراری رد می‌شود.
- `externalCode` تکراری قبل از نوشتن بررسی می‌شود و unique index دیتابیس نیز آخرین لایه محافظت است.
- مقادیر مالی باید عدد صحیح و غیرمنفی بر حسب تومان باشند.

### تست پذیرش اتمیک بودن پیش از Production

1. در bulk-sync دو شناسه معتبر و یک شناسه ناموجود بفرستید؛ باید خطا دریافت شود و هیچ‌یک از خودروهای معتبر تغییر نکنند.
2. bulk-sync با چند تغییر قیمت اجرا کنید؛ همه قیمت‌ها و همه تاریخچه‌ها باید با هم ثبت شوند.
3. یک درخواست را با `externalCode` تکراری اجرا کنید؛ کل عملیات باید Rollback شود.
4. هنگام ثبت bulk-sync، MongoDB را در محیط تست قطع کنید؛ نباید هیچ زیرمجموعه‌ای از تغییرات Commit شده باشد.
5. دو درخواست هم‌زمان برای تغییر قیمت یک خودرو اجرا کنید؛ نتیجه نباید overwrite خاموش باشد و تاریخچه باید با قیمت واقعی نهایی سازگار بماند.
6. سرور را با MongoDB Standalone اجرا کنید؛ برنامه باید به‌علت نبود transaction support از شروع سرویس جلوگیری کند.

**توجه:** تراکنش، atomicity و consistency را تضمین می‌کند؛ برای جلوگیری از اجرای دوباره درخواست پس از timeout شبکه، قرارداد مستقل Idempotency-Key نیز باید در کلاینت پیاده‌سازی شود. در این نسخه، retry کورکورانه درخواست‌های تغییردهنده توصیه نمی‌شود؛ ابتدا وضعیت را با GET بررسی کنید.
