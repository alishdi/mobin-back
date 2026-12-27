# API درخواست مشاوره خرید خودرو — مبین خودرو

این ماژول فقط در بک‌اند اضافه شده و برای فرم صفحه سایت و پنل ادمین API مستقل دارد.

## 1) ثبت درخواست عمومی

`POST /api/v1/consultation-requests`

بدون JWT و بدون API Key.

نمونه بدنه:

```json
{
  "fullName": "علی رضایی",
  "requestedCar": "KMC K7",
  "phone": "09123456789"
}
```

شماره موبایل با ارقام فارسی/عربی و قالب‌های `+98` و `0098` نیز پذیرفته و به قالب استاندارد `09xxxxxxxxx` تبدیل می‌شود.

## 2) فهرست درخواست‌ها برای ادمین

`GET /api/v1/admin/consultation-requests`

نیازمند Bearer JWT و مجوز `consultation:manage` است. سوپرادمین به‌صورت پیش‌فرض دسترسی دارد.

پارامترها:
- `page`: شماره صفحه، پیش‌فرض 1
- `limit`: تعداد در صفحه، پیش‌فرض 20 و حداکثر 100
- `status`: یکی از `new`, `in_progress`, `contacted`, `completed`, `rejected`
- `search`: جست‌وجو در نام، نام خودرو و موبایل
- `requestedCar`: فیلتر خودرو
- `phone`: فیلتر شماره تماس
- `from`, `to`: بازه تاریخ ثبت با فرمت ISO 8601

نمونه:

`GET /api/v1/admin/consultation-requests?page=1&limit=20&status=new&search=KMC`

پاسخ شامل `items`، اطلاعات `pagination` و شمارش درخواست‌ها بر اساس وضعیت (`statusCounts`) است. برای سبک ماندن فهرست، تاریخچه کامل پیگیری در endpoint جزئیات ارائه می‌شود.

## 3) جزئیات درخواست و تاریخچه

`GET /api/v1/admin/consultation-requests/{id}`

تاریخچه همه تغییر وضعیت‌ها، یادداشت‌ها، نام ادمین و زمان هر پیگیری را برمی‌گرداند.

## 4) ثبت نتیجه پیگیری

`PATCH /api/v1/admin/consultation-requests/{id}/follow-up`

نمونه:

```json
{
  "status": "contacted",
  "note": "با مشتری تماس گرفته شد؛ منتظر اعلام زمان مراجعه است."
}
```

وضعیت‌ها:
- `new`: جدید
- `in_progress`: در حال پیگیری
- `contacted`: تماس گرفته شد
- `completed`: تکمیل شد
- `rejected`: رد شد

در هر تغییر، وضعیت جاری، یادداشت ادمین، ادمین مسئول، زمان آخرین پیگیری و یک رکورد مستقل در `followUpHistory` ذخیره می‌شود. سوابق قبلی پاک یا بازنویسی نمی‌شوند.

## 5) دسترسی ادمین‌ها

مجوز جدید `consultation:manage` به enum مجوزهای سامانه اضافه شده است. برای ادمین/اپراتورهای فعلی، این مجوز باید از بخش مدیریت دسترسی‌ها فعال شود. سوپرادمین به همه مجوزها دسترسی دارد.

## 6) ذخیره‌سازی

Collection مدل: `consultationrequests` (نام پیش‌فرض Mongoose)

ایندکس‌ها برای تاریخ ثبت، وضعیت، موبایل و خودرو تعریف شده‌اند. هیچ Seed یا Migration لازم نیست؛ Collection و ایندکس‌ها هنگام اجرای برنامه توسط Mongoose مدیریت می‌شوند.

## 7) نمونه cURL

ثبت عمومی:

```bash
curl -X POST "http://localhost:3000/api/v1/consultation-requests" \
  -H "Content-Type: application/json" \
  -d '{"fullName":"علی رضایی","requestedCar":"KMC K7","phone":"09123456789"}'
```

فهرست ادمین:

```bash
curl "http://localhost:3000/api/v1/admin/consultation-requests?page=1&limit=20&status=new" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT"
```

تغییر وضعیت:

```bash
curl -X PATCH "http://localhost:3000/api/v1/admin/consultation-requests/REQUEST_ID/follow-up" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT" \
  -H "Content-Type: application/json" \
  -d '{"status":"completed","note":"مشاوره انجام شد"}'
```
