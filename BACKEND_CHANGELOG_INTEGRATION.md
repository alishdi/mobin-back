# Backend Change Log — V6.0.3

## Canonical single-price architecture
- `CarModel.price` is the only price used by the public website, admin UI, CEO API and bulk sync.
- CEO API Key endpoint: `PATCH /api/v1/external/catalog/models/{identifier}/price`.
- Internal admin endpoint: `PATCH /api/v1/admin/catalog/models/{identifier}/price`.
- Both endpoints update the same persisted model field and record price history.
- Legacy source-specific endpoints are compatibility aliases only; no separate CEO price is stored or read.
- Legacy `SourcePrice` model registration was removed from the active catalog module. Existing collection documents are left untouched and ignored.
- API key scope for price writes is `pricing:write`; old source-specific scopes remain accepted only by the guard for already-issued keys.

## Dashboard
- Dashboard counts follow the exact public visibility chain: Brand.isActive=true -> Car.isActive=true -> CarModel.isActive=true. Active car groups and active model listings are reported separately.
- The dashboard distinguishes active model listings from active parent car groups.

## Important data note
- Existing legacy SourcePrice values are not automatically copied into `CarModel.price`. Review any old experimental records manually before cleanup.
- Price update does not automatically recalculate installment plans.


## V6.0.6 — درخواست مشاوره خرید خودرو
- ماژول مستقل ثبت درخواست مشاوره از سایت اضافه شد.
- API مدیریت ادمین با فیلتر، جست‌وجو، pagination و شمارش وضعیت‌ها اضافه شد.
- تاریخچه غیرقابل‌حذف پیگیری، یادداشت ادمین، مسئول پیگیری و زمان آخرین پیگیری ذخیره می‌شود.
- مجوز `consultation:manage` اضافه شد.
- جزئیات قرارداد API در `CONSULTATION_REQUESTS_API.md` ثبت شده است.
