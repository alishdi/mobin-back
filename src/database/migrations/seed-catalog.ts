import 'dotenv/config';
import mongoose, { Schema, Types } from 'mongoose';

// Keep seed scripts connected to the exact database used by the NestJS app.
// The backend configuration uses MONGO_URI; previously this script ignored it
// and silently seeded a different default database/port.
const MONGODB_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  process.env.DATABASE_URL ||
  'mongodb://127.0.0.1:27017/mobin_khodro';

const ProductTypeSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    order: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false },
);

const BrandSchema = new Schema(
  {
    name: { type: String, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    productType: { type: String, enum: ['domestic', 'imported'], required: true },
    categorySlug: { type: String, default: '' },
    logo: { type: String, default: '' },
    order: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false },
);

const CarSchema = new Schema(
  {
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, default: '' },
    productType: { type: String, enum: ['domestic', 'imported'], required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false },
);

const CarModelSchema = new Schema(
  {
    car: { type: Schema.Types.ObjectId, ref: 'Car', required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    year: { type: Number, default: 1404 },
    price: { type: Number, required: true },
    mileageStatus: { type: String, default: 'صفر کیلومتر' },
    options: { type: [String], default: [] },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false },
);

const InstallmentPlanSchema = new Schema(
  {
    carModel: {
      type: Schema.Types.ObjectId,
      ref: 'CarModel',
      required: true,
      unique: true,
    },
    firstDownPayment: { type: Number, required: true },
    secondDownPaymentAfter2Months: { type: Number, default: 0 },
    secondDownPaymentAfter7Months: { type: Number, default: 0 },
    guarantorStatus: { type: String, default: 'بدون ضامن' },
    deliveryStatus: { type: String, default: 'تحویل یک‌ساعته' },
    tiers: {
      type: [
        {
          months: { type: Number, required: true },
          monthlyInstallment: { type: Number, required: true },
          secondDownPaymentAfter2Months: { type: Number, default: 0 },
          secondDownPaymentAfter7Months: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false },
);

const MenuSchema = new Schema(
  {
    title: { type: String, required: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
    order: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    subMenus: { type: [Schema.Types.Mixed], default: [] },
  },
  { timestamps: true, strict: false },
);

const FooterSchema = new Schema(
  {
    siteName: { type: String, default: 'مبین خودرو' },
    aboutText: { type: String, default: '' },
    address: { type: String, default: '' },
    phones: { type: [String], default: [] },
    workingHours: { type: String, default: '' },
    columns: {
      type: [
        {
          columnTitle: { type: String, required: true },
          links: [
            {
              title: { type: String, required: true },
              url: { type: String, required: true },
            },
          ],
        },
      ],
      default: [],
    },
    socials: { type: Schema.Types.Mixed, default: {} },
    copyrightText: { type: String, default: '' },
  },
  { timestamps: true, strict: false },
);

function buildModelSlugFromTitle(title: string): string {
  const normalized = String(title || '')
    .trim()
    .replace(/\u200c/g, ' ')
    .replace(/^(فروش-اقساطی-|فروش-اقساط-|فروش اقساطی |فروش اقساط )/iu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return `فروش-اقساطی-${normalized}`;
}

interface SeedBrandDef {
  name: string;
  megaTitle: string;
  slug: string;
  productType: 'domestic' | 'imported';
  categorySlug: string;
}

const BRANDS: SeedBrandDef[] = [
  // ۱۰ برند خودروهای داخلی
  {
    name: 'ایران خودرو',
    megaTitle: 'فروش اقساطی ایران خودرو',
    slug: 'فروش-اقساطی-ایران-خودرو',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'سایپا',
    megaTitle: 'فروش اقساط سایپا',
    slug: 'فروش-اقساط-سایپا',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'فونیکس تیگو',
    megaTitle: 'فروش اقساطی فونیکس تیگو',
    slug: 'فروش-اقساطی-فونیکس-تیگو',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'کرمان موتور',
    megaTitle: 'فروش اقساطی کرمان موتور',
    slug: 'فروش-اقساطی-کرمان-موتور',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'گروه بهمن',
    megaTitle: 'فروش اقساطی گروه بهمن',
    slug: 'فروش-اقساطی-گروه-بهمن',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'لوکانو',
    megaTitle: 'فروش اقساطی لوکانو',
    slug: 'فروش-اقساطی-لوکانو',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'تانک',
    megaTitle: 'فروش اقساطی تانک',
    slug: 'فروش-اقساطی-تانک',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'آریزو',
    megaTitle: 'فروش اقساطی آریزو',
    slug: 'فروش-اقساطی-آریزو',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'لاماری',
    megaTitle: 'فروش اقساطی لاماری',
    slug: 'فروش-اقساطی-لاماری',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },
  {
    name: 'ام وی ام',
    megaTitle: 'فروش اقساطی ام وی ام',
    slug: 'فروش-اقساطی-ام-وی-ام',
    productType: 'domestic',
    categorySlug: 'فروش-اقساطی-خودروهای-داخلی',
  },

  // ۱۲ برند خودروهای وارداتی
  {
    name: 'مرسدس بنز',
    megaTitle: 'فروش اقساطی مرسدس بنز',
    slug: 'فروش-اقساطی-بنز',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'بی ام و',
    megaTitle: 'فروش اقساطی بی ام و',
    slug: 'فروش-اقساطی-بی-ام-و',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'هیوندای',
    megaTitle: 'فروش اقساطی هیوندای',
    slug: 'فروش-اقساطی-هیوندای',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'کیا موتورز',
    megaTitle: 'فروش اقساطی کیا موتورز',
    slug: 'فروش-اقساطی-کیا',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'تویوتا',
    megaTitle: 'فروش اقساطی تویوتا',
    slug: 'فروش-اقساطی-تویوتا',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'لکسوس',
    megaTitle: 'فروش اقساطی لکسوس',
    slug: 'فروش-اقساطی-لکسوس',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'رنو',
    megaTitle: 'فروش اقساطی رنو',
    slug: 'فروش-اقساطی-رنو',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'فولکس واگن',
    megaTitle: 'فروش اقساطی فولکس واگن',
    slug: 'فروش-اقساطی-فولکس-واگن',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'نیسان',
    megaTitle: 'فروش اقساطی نیسان',
    slug: 'فروش-اقساطی-نیسان',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'میتسوبیشی',
    megaTitle: 'فروش اقساطی میتسوبیشی',
    slug: 'فروش-اقساطی-میتسوبیشی',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'سوزوکی',
    megaTitle: 'فروش اقساطی سوزوکی',
    slug: 'فروش-اقساطی-سوزوکی',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
  {
    name: 'سانگ یانگ',
    megaTitle: 'فروش اقساطی سانگ یانگ',
    slug: 'فروش-اقساطی-سانگ-یانگ',
    productType: 'imported',
    categorySlug: 'فروش-اقساطی-خودروهای-خارجی',
  },
];

interface ModelSeedInput {
  title: string;
  brandSlug: string;
  productType: 'domestic' | 'imported';
  price: number;
  year?: number;
}

const RAW_MODELS: ModelSeedInput[] = [
  // ایران خودرو
  { title: 'پژو 207 دنده ای', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 880000000 },
  { title: 'پژو 207 اتومات', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1080000000 },
  { title: 'پژو 207 صندوق', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 940000000 },
  { title: 'دنا پلاس توربو', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1190000000 },
  { title: 'دنا پلاس', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1050000000 },
  { title: 'دنا', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 920000000 },
  { title: 'تارا', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 980000000 },
  { title: 'ری را', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1520000000 },
  { title: 'هایما S5', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1350000000 },
  { title: 'هایما S7', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1480000000 },
  { title: 'هایما S8', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1790000000 },
  { title: 'هایما X7', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1680000000 },
  { title: 'پژو 2008', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 1950000000 },
  { title: 'پارس LX', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 810000000 },
  { title: 'پارس اتومات', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 930000000 },
  { title: 'رانا پلاس', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 730000000 },
  { title: '206 تیپ 3 پانوراما', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 790000000 },
  { title: 'دانگ فنگ H30 کراس', brandSlug: 'فروش-اقساطی-ایران-خودرو', productType: 'domestic', price: 890000000 },

  // سایپا
  { title: 'شاهین', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 870000000 },
  { title: 'اطلس', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 690000000 },
  { title: 'سهند', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 660000000 },
  { title: 'کوییک', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 575000000 },
  { title: 'ساینا', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 550000000 },
  { title: 'آریسان 2', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 585000000 },
  { title: 'چانگان CS35', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 1290000000 },
  { title: 'چانگان CS35 جدید', brandSlug: 'فروش-اقساط-سایپا', productType: 'domestic', price: 1690000000 },

  // فونیکس تیگو
  { title: 'فونیکس تیگو 8 پرو مکس', brandSlug: 'فروش-اقساطی-فونیکس-تیگو', productType: 'domestic', price: 2450000000 },
  { title: 'فونیکس تیگو 7 پرو', brandSlug: 'فروش-اقساطی-فونیکس-تیگو', productType: 'domestic', price: 1980000000 },

  // کرمان موتور
  { title: 'کی ام سی X5', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1670000000 },
  { title: 'کی ام سی A5', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1580000000 },
  { title: 'KMC K7', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1890000000 },
  { title: 'KM7 EJ7', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1750000000 },
  { title: 'جک S5', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1460000000 },
  { title: 'جک S3', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1140000000 },
  { title: 'جک J4', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 960000000 },
  { title: 'بک X3', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1180000000 },
  { title: 'ایگل', brandSlug: 'فروش-اقساطی-کرمان-موتور', productType: 'domestic', price: 1090000000 },

  // گروه بهمن
  { title: 'دیگنیتی', brandSlug: 'فروش-اقساطی-گروه-بهمن', productType: 'domestic', price: 1850000000 },
  { title: 'فیدلیتی', brandSlug: 'فروش-اقساطی-گروه-بهمن', productType: 'domestic', price: 1920000000 },
  { title: 'فوتون تونلند G7', brandSlug: 'فروش-اقساطی-گروه-بهمن', productType: 'domestic', price: 2250000000 },

  // لوکانو
  { title: 'لوکانو L7 و L8', brandSlug: 'فروش-اقساطی-لوکانو', productType: 'domestic', price: 2890000000 },

  // تانک
  { title: 'تانک 300', brandSlug: 'فروش-اقساطی-تانک', productType: 'domestic', price: 3950000000 },

  // آریزو
  { title: 'آریزو 6 پرو', brandSlug: 'فروش-اقساطی-آریزو', productType: 'domestic', price: 1620000000 },
  { title: 'آریزو 8', brandSlug: 'فروش-اقساطی-آریزو', productType: 'domestic', price: 2280000000 },

  // لاماری
  { title: 'لاماری ایما', brandSlug: 'فروش-اقساطی-لاماری', productType: 'domestic', price: 1960000000 },

  // ام وی ام
  { title: 'ام وی ام X55 پرو', brandSlug: 'فروش-اقساطی-ام-وی-ام', productType: 'domestic', price: 1490000000 },
  { title: 'ام وی ام X33 کراس', brandSlug: 'فروش-اقساطی-ام-وی-ام', productType: 'domestic', price: 1180000000 },

  // مرسدس بنز
  { title: 'بنز A200L', brandSlug: 'فروش-اقساطی-بنز', productType: 'imported', price: 4700000000 },
  { title: 'بنز C200L', brandSlug: 'فروش-اقساطی-بنز', productType: 'imported', price: 5300000000 },
  { title: 'بنز A180L', brandSlug: 'فروش-اقساطی-بنز', productType: 'imported', price: 4300000000 },

  // بی ام و
  { title: 'بی ام و X2', brandSlug: 'فروش-اقساطی-بی-ام-و', productType: 'imported', price: 4600000000 },
  { title: 'بی ام و iX1', brandSlug: 'فروش-اقساطی-بی-ام-و', productType: 'imported', price: 4400000000 },

  // هیوندای
  { title: 'هیوندای آزرا', brandSlug: 'فروش-اقساطی-هیوندای', productType: 'imported', price: 3800000000 },
  { title: 'هیوندای کونا', brandSlug: 'فروش-اقساطی-هیوندای', productType: 'imported', price: 2950000000 },

  // کیا موتورز
  { title: 'کیا اسپورتیج', brandSlug: 'فروش-اقساطی-کیا', productType: 'imported', price: 3450000000 },
  { title: 'کیا K3', brandSlug: 'فروش-اقساطی-کیا', productType: 'imported', price: 2650000000 },
  { title: 'کیا سلتوس', brandSlug: 'فروش-اقساطی-کیا', productType: 'imported', price: 2780000000 },
  { title: 'سراتو آپشنال', brandSlug: 'فروش-اقساطی-کیا', productType: 'imported', price: 1820000000 },

  // تویوتا
  { title: 'تویوتا پرادو 2026', brandSlug: 'فروش-اقساطی-تویوتا', productType: 'imported', price: 6500000000 },
  { title: 'تویوتا BZ4', brandSlug: 'فروش-اقساطی-تویوتا', productType: 'imported', price: 3900000000 },

  // لکسوس
  { title: 'لکسوس NX350', brandSlug: 'فروش-اقساطی-لکسوس', productType: 'imported', price: 5900000000 },

  // رنو
  { title: 'رنو ساندرو', brandSlug: 'فروش-اقساطی-رنو', productType: 'imported', price: 1280000000 },
  { title: 'رنو ساندرو استپ وی', brandSlug: 'فروش-اقساطی-رنو', productType: 'imported', price: 1390000000 },
  { title: 'رنو کولیوس', brandSlug: 'فروش-اقساطی-رنو', productType: 'imported', price: 3250000000 },

  // فولکس واگن
  { title: 'فولکس ID4', brandSlug: 'فروش-اقساطی-فولکس-واگن', productType: 'imported', price: 3250000000 },

  // نیسان
  { title: 'نیسان آلتیما', brandSlug: 'فروش-اقساطی-نیسان', productType: 'imported', price: 3300000000 },
  { title: 'نیسان ترا', brandSlug: 'فروش-اقساطی-نیسان', productType: 'imported', price: 3400000000 },
  { title: 'نیسان سیلفی', brandSlug: 'فروش-اقساطی-نیسان', productType: 'imported', price: 2550000000 },
  { title: 'نیسان قشقایی', brandSlug: 'فروش-اقساطی-نیسان', productType: 'imported', price: 3150000000 },

  // میتسوبیشی
  { title: 'میتسوبیشی اوتلندر', brandSlug: 'فروش-اقساطی-میتسوبیشی', productType: 'imported', price: 3650000000 },

  // سوزوکی
  { title: 'سوزوکی بالنو', brandSlug: 'فروش-اقساطی-سوزوکی', productType: 'imported', price: 2150000000 },

  // سانگ یانگ
  { title: 'سانگ یانگ تیوولی', brandSlug: 'فروش-اقساطی-سانگ-یانگ', productType: 'imported', price: 2290000000 },
];


const DEFAULT_BRAND_LOGOS: Record<string, string> = {
  'فروش-اقساطی-ایران-خودرو': '/content/brand-logos/domestic/irankhodro.webp',
  'فروش-اقساط-سایپا': '/content/brand-logos/domestic/saipa.webp',
  'فروش-اقساطی-فونیکس-تیگو': '/content/brand-logos/domestic/fownix.webp',
  'فروش-اقساطی-کرمان-موتور': '/content/brand-logos/domestic/kmc.webp',
  'فروش-اقساطی-گروه-بهمن': '/content/brand-logos/domestic/bahman.webp',
  'فروش-اقساطی-لوکانو': '/content/brand-logos/domestic/lucano.webp',
  'فروش-اقساطی-تانک': '/content/brand-logos/domestic/tank.webp',
  'فروش-اقساطی-آریزو': '/content/brand-logos/domestic/cherry.webp',
  'فروش-اقساطی-لاماری': '/content/brand-logos/domestic/lamari.webp',
  'فروش-اقساطی-ام-وی-ام': '/content/brand-logos/domestic/mvm.webp',
  'فروش-اقساطی-بنز': '/content/brand-logos/forigen/mercedes-benz.webp',
  'فروش-اقساطی-بی-ام-و': '/content/brand-logos/forigen/bmw.webp',
  'فروش-اقساطی-هیوندای': '/content/brand-logos/forigen/hyundai.webp',
  'فروش-اقساطی-کیا': '/content/brand-logos/forigen/kia.webp',
  'فروش-اقساطی-تویوتا': '/content/brand-logos/forigen/toyota.webp',
  'فروش-اقساطی-لکسوس': '/content/brand-logos/forigen/lexus.webp',
  'فروش-اقساطی-میتسوبیشی': '/content/brand-logos/forigen/mitsubishi.webp',
  'فروش-اقساطی-نیسان': '/content/brand-logos/forigen/nissan.webp',
  'فروش-اقساطی-رنو': '/content/brand-logos/forigen/renault.webp',
  'فروش-اقساطی-سانگ-یانگ': '/content/brand-logos/forigen/ssangyong.webp',
  'فروش-اقساطی-سوزوکی': '/content/brand-logos/forigen/suzuki.webp',
  'فروش-اقساطی-فولکس-واگن': '/content/brand-logos/forigen/w.webp',
};

const brandSlugSet = new Set(BRANDS.map((b) => b.slug));
const usedModelSlugs = new Set<string>();

const MODELS: Array<ModelSeedInput & { slug: string }> = RAW_MODELS.map((m) => {
  let baseSlug = buildModelSlugFromTitle(m.title);
  if (brandSlugSet.has(baseSlug)) {
    baseSlug = `${baseSlug}-مدل`;
  }
  let finalSlug = baseSlug;
  let counter = 2;
  while (usedModelSlugs.has(finalSlug)) {
    finalSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }
  usedModelSlugs.add(finalSlug);

  return {
    ...m,
    slug: finalSlug,
  };
});

const modelSlugByTitle = new Map<string, string>(
  MODELS.map((m) => [m.title, m.slug]),
);

const DEFAULT_FOOTER_SEED = {
  siteName: 'مبین خودرو',
  aboutText:
    'تجربه خرید اقساطی خودرو با شرایط شفاف، تحویل یک‌ساعته، بدون ضامن و اقساط تا ۷۲ ماه.',
  address: [
    'شعبه قیطریه||تهران، ابتدای بلوار قیطریه (جنوب به شمال)، نبش خیابان تواضعی، پلاک ۱۵',
    'شعبه پونک||تهران، بزرگراه ستاری شمال، بلوار میرزابابایی، بعد از ایران زمین شمالی، پلاک ۱۶۸/۱',
    'شعبه البرز||استان البرز، عظیمیه، بلوار ۴۵ متری کاج، پلاک ۱۹',
  ].join('\n'),
  phones: [
    'شعبه قیطریه|021-78118',
    'شعبه پونک|021-48280',
    'شعبه البرز|026-33113',
  ],
  workingHours: 'خیابان‌های شهر منتظرتن!',
  columns: [
    {
      columnTitle: 'خودروها',
      links: [
        { title: 'فروش اقساطی دنا', url: `/product/${modelSlugByTitle.get('دنا') || 'فروش-اقساطی-دنا'}` },
        { title: 'فروش اقساطی دنا پلاس', url: `/product/${modelSlugByTitle.get('دنا پلاس') || 'فروش-اقساطی-دنا-پلاس'}` },
        { title: 'فروش اقساطی دنا پلاس توربو', url: `/product/${modelSlugByTitle.get('دنا پلاس توربو') || 'فروش-اقساطی-دنا-پلاس-توربو'}` },
        { title: 'فروش اقساطی تارا', url: `/product/${modelSlugByTitle.get('تارا') || 'فروش-اقساطی-تارا'}` },
        { title: 'فروش اقساطی تانک ۳۰۰', url: `/product/${modelSlugByTitle.get('تانک 300') || 'فروش-اقساطی-تانک-300'}` },
        { title: 'فروش اقساطی ۲۰۷ اتومات', url: `/product/${modelSlugByTitle.get('پژو 207 اتومات') || 'فروش-اقساطی-پژو-207-اتومات'}` },
        { title: 'فروش اقساطی ۲۰۷ دنده', url: `/product/${modelSlugByTitle.get('پژو 207 دنده ای') || 'فروش-اقساطی-پژو-207-دنده-ای'}` },
      ],
    },
    {
      columnTitle: 'جدول اقساط برندها',
      links: [
        { title: 'فروش اقساطی ایران خودرو', url: '/product/فروش-اقساطی-ایران-خودرو' },
        { title: 'فروش اقساط سایپا', url: '/product/فروش-اقساط-سایپا' },
        { title: 'فروش اقساطی فونیکس تیگو', url: '/product/فروش-اقساطی-فونیکس-تیگو' },
        { title: 'فروش اقساطی کرمان موتور', url: '/product/فروش-اقساطی-کرمان-موتور' },
        { title: 'فروش اقساطی گروه بهمن', url: '/product/فروش-اقساطی-گروه-بهمن' },
        { title: 'فروش اقساطی آریزو', url: '/product/فروش-اقساطی-آریزو' },
        { title: 'فروش اقساطی ام وی ام', url: '/product/فروش-اقساطی-ام-وی-ام' },
      ],
    },
    {
      columnTitle: 'ابزارهای محاسبه',
      links: [
        { title: 'محاسبه توان پرداخت قسط', url: '/content/installment-affordability' },
      ],
    },
  ],
  socials: {
    instagram: 'https://instagram.com',
    email: 'mailto:info@mobinkhodro.ir',
    ctaTitle: 'برای خرید اقساطی خودرو آماده اید؟',
    ctaSubtitle:
      'فرم درخواست مشاوره را تکمیل کنید تا کارشناسان در ساعات اداری با شما تماس بگیرند.',
    ctaButtonText: 'درخواست مشاوره',
    ctaButtonUrl: '/consultation',
    badges: 'تحویل یک‌ساعته|بدون ضامن|اقساط ۷۲ ماهه',
    developerText: 'طراحی و توسعه: طراحی وب مبینا',
    developerUrl: 'https://mobinweb.ir',
  },
  copyrightText:
    'مبین خودرو ماندگار | شماره ثبت ۵۳۷۶۷۱ | تمامی حقوق محفوظ است ©',
};

function createInstallmentPlanDoc(carModelId: Types.ObjectId, price: number) {
  const firstDownPayment = Math.round(price * 0.35);
  const secondAfter2 = Math.round(price * 0.1);
  const secondAfter7 = Math.round(price * 0.05);
  const financedPrincipal = Math.max(
    0,
    price - firstDownPayment - secondAfter2 - secondAfter7,
  );

  const tiers = [12, 24, 36, 48, 60, 72].map((months) => {
    const monthlyInstallment = Math.round((financedPrincipal * 1.22) / months);
    return {
      months,
      monthlyInstallment,
      secondDownPaymentAfter2Months: secondAfter2,
      secondDownPaymentAfter7Months: secondAfter7,
    };
  });

  return {
    carModel: carModelId,
    firstDownPayment,
    secondDownPaymentAfter2Months: secondAfter2,
    secondDownPaymentAfter7Months: secondAfter7,
    guarantorStatus: 'بدون ضامن',
    deliveryStatus: 'تحویل یک‌ساعته',
    tiers,
    isActive: true,
  };
}

export async function runSeed() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGODB_URI);
  }

  const db = mongoose.connection.db;
  if (db && process.env.SEED_CATALOG_RESET === 'true') {
    // Destructive reset is opt-in only. Normal runs below are idempotent.
    const colsToReset = [
      'producttypes', 'brands', 'cars', 'carmodels',
      'installmentplans', 'menus', 'submenus', 'megamenus', 'footers',
    ];
    const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));
    for (const col of colsToReset) {
      if (existing.has(col)) await db.dropCollection(col);
    }
  }

  const ProductTypeModel =
    mongoose.models.ProductType ||
    mongoose.model('ProductType', ProductTypeSchema);
  const BrandModel =
    mongoose.models.Brand || mongoose.model('Brand', BrandSchema);
  const CarModelDoc =
    mongoose.models.Car || mongoose.model('Car', CarSchema);
  const CarModelEntityDoc =
    mongoose.models.CarModel || mongoose.model('CarModel', CarModelSchema);
  const InstallmentPlanDoc =
    mongoose.models.InstallmentPlan ||
    mongoose.model('InstallmentPlan', InstallmentPlanSchema);
  const MenuDoc = mongoose.models.Menu || mongoose.model('Menu', MenuSchema);
  const SubMenuDoc = mongoose.models.SubMenu || mongoose.model('SubMenu', new Schema({ menu: { type: Schema.Types.ObjectId, required: true }, title: { type: String, required: true }, url: { type: String, default: '' }, icon: { type: String, default: '' }, order: { type: Number, default: 0 }, isActive: { type: Boolean, default: true } }, { timestamps: true, collection: 'submenus', strict: false }));
  const MegaMenuDoc = mongoose.models.MegaMenu || mongoose.model('MegaMenu', new Schema({ subMenu: { type: Schema.Types.ObjectId, required: true }, title: { type: String, required: true }, url: { type: String, default: '' }, image: { type: String, default: '' }, badge: { type: String, default: '' }, order: { type: Number, default: 0 }, isActive: { type: Boolean, default: true } }, { timestamps: true, collection: 'megamenus', strict: false }));
  const FooterDoc =
    mongoose.models.Footer || mongoose.model('Footer', FooterSchema);

  // ۱. انواع خودرو (داخلی / وارداتی)
  const types = [
    {
      code: 'domestic',
      title: 'خودروهای داخلی',
      slug: 'فروش-اقساطی-خودروهای-داخلی',
      order: 1,
      isActive: true,
    },
    {
      code: 'imported',
      title: 'خودروهای وارداتی',
      slug: 'فروش-اقساطی-خودروهای-خارجی',
      order: 2,
      isActive: true,
    },
  ];
  for (const t of types) {
    const now = new Date();
    const existingType = await ProductTypeModel.collection.findOne({ code: t.code }, { projection: { order: 1 } });
    if (!existingType) {
      await ProductTypeModel.collection.updateOne(
        { code: t.code },
        { $setOnInsert: { ...t, createdAt: now, updatedAt: now } },
        { upsert: true },
      );
    } else if (existingType.order === undefined || existingType.order === null) {
      // Backfill the old schema's missing sort field without touching a value set by an administrator.
      await ProductTypeModel.collection.updateOne({ code: t.code }, { $set: { order: t.order, updatedAt: now } });
    }
  }

  // ۲. ثبت برندها + ساخت Car برای هر برند
  // مهاجرت سازگار اسلاگ قدیمی سایپا به آدرس جدید /product/فروش-اقساط-سایپا
  // رکورد موجود را تغییر می‌دهیم تا اجرای Seed باعث ساخت برند/خودروی تکراری نشود.
  const oldSaipaSlug = 'فروش-اقساطی-سایپا';
  const newSaipaSlug = 'فروش-اقساط-سایپا';
  const oldSaipaBrand = await BrandModel.collection.findOne({ slug: oldSaipaSlug });
  const newSaipaBrand = await BrandModel.collection.findOne({ slug: newSaipaSlug });
  if (oldSaipaBrand && !newSaipaBrand) {
    await BrandModel.collection.updateOne(
      { _id: oldSaipaBrand._id },
      { $set: { slug: newSaipaSlug, updatedAt: new Date() } },
    );
  }
  const oldSaipaCarSlug = `خودرو-${oldSaipaSlug}`;
  const newSaipaCarSlug = `خودرو-${newSaipaSlug}`;
  const oldSaipaCar = await CarModelDoc.collection.findOne({ slug: oldSaipaCarSlug });
  const newSaipaCar = await CarModelDoc.collection.findOne({ slug: newSaipaCarSlug });
  if (oldSaipaCar && !newSaipaCar) {
    await CarModelDoc.collection.updateOne(
      { _id: oldSaipaCar._id },
      { $set: { slug: newSaipaCarSlug, updatedAt: new Date() } },
    );
  }

  const carIdByBrandSlug = new Map<string, Types.ObjectId>();

  for (let i = 0; i < BRANDS.length; i++) {
    const b = BRANDS[i];
    const existingBrand = await BrandModel.collection.findOne({ slug: b.slug }, { projection: { _id: 1, logo: 1 } });
    const defaultLogo = DEFAULT_BRAND_LOGOS[b.slug] || '';
    const now = new Date();
    if (!existingBrand) {
      await BrandModel.collection.updateOne(
        { slug: b.slug },
        { $setOnInsert: { slug: b.slug, name: b.name, title: b.name, productType: b.productType, categorySlug: b.categorySlug, order: i + 1, isActive: true, logo: defaultLogo, createdAt: now, updatedAt: now } },
        { upsert: true },
      );
    } else if (!existingBrand.logo && defaultLogo) {
      // Fill only an empty logo; never overwrite a logo or any other admin-managed brand field.
      await BrandModel.collection.updateOne({ _id: existingBrand._id }, { $set: { logo: defaultLogo, updatedAt: now } });
    }
    const brandId = (await BrandModel.collection.findOne({ slug: b.slug }))?._id;
    if (!brandId) throw new Error(`Failed to seed brand: ${b.slug}`);

    const carSlug = `خودرو-${b.slug}`;
    const carNow = new Date();
    await CarModelDoc.collection.updateOne(
      { slug: carSlug },
      { $setOnInsert: { slug: carSlug, brand: brandId, name: b.name, productType: b.productType, image: '', isActive: true, createdAt: carNow, updatedAt: carNow } },
      { upsert: true },
    );
    const carId = (await CarModelDoc.collection.findOne({ slug: carSlug }))?._id;
    if (!carId) throw new Error(`Failed to seed car: ${carSlug}`);
    carIdByBrandSlug.set(b.slug, carId as Types.ObjectId);
  }

  // ۳. اسلاگ برند رزرو است و هیچ مدل خودرویی نباید همان اسلاگ را داشته باشد.
  // این پاک‌سازی، رکوردهای قدیمی دیتابیس را نیز که قبلاً با اسلاگ برند ذخیره شده‌اند اصلاح می‌کند.
  for (const brand of BRANDS) {
    const collidingModel = await CarModelEntityDoc.collection.findOne({ slug: brand.slug });
    if (collidingModel) {
      const matchingSeedModel = MODELS.find((model) => model.brandSlug === brand.slug);
      const safeModelSlug = matchingSeedModel?.slug || `${brand.slug}-مدل`;
      const alreadySeededModel = await CarModelEntityDoc.collection.findOne({
        slug: safeModelSlug,
        _id: { $ne: collidingModel._id },
      });
      if (alreadySeededModel) {
        // رکورد قدیمیِ متداخل را غیرفعال می‌کنیم؛ مدل Seed‌شده و معتبر باقی می‌ماند.
        await CarModelEntityDoc.collection.updateOne(
          { _id: collidingModel._id },
          { $set: { slug: `${brand.slug}-legacy-${String(collidingModel._id).slice(-6)}`, isActive: false, updatedAt: new Date() } },
        );
      } else {
        await CarModelEntityDoc.collection.updateOne(
          { _id: collidingModel._id },
          { $set: { slug: safeModelSlug, updatedAt: new Date() } },
        );
      }
    }
  }

  // ۴. ثبت مدل‌ها (carmodels) و طرح‌های اقساط (installmentplans)
  let seededModelsCount = 0;
  for (let i = 0; i < MODELS.length; i++) {
    const m = MODELS[i];
    const carId = carIdByBrandSlug.get(m.brandSlug);
    if (!carId) continue;

    const modelNow = new Date();
    await CarModelEntityDoc.collection.updateOne(
      { slug: m.slug },
      { $setOnInsert: {
        slug: m.slug, car: carId, title: m.title, year: m.year || 1404, price: m.price,
        mileageStatus: 'صفر کیلومتر', options: ['تحویل فوری', 'بیمه بدنه', 'گارانتی فعال'],
        isAvailable: true, isActive: true, createdAt: modelNow, updatedAt: modelNow,
      } },
      { upsert: true },
    );
    const modelId = (await CarModelEntityDoc.collection.findOne({ slug: m.slug }))?._id;
    if (!modelId) throw new Error(`Failed to seed car model: ${m.slug}`);

    const planNow = new Date();
    await InstallmentPlanDoc.collection.updateOne(
      { carModel: modelId },
      { $setOnInsert: { ...createInstallmentPlanDoc(modelId, m.price), createdAt: planNow, updatedAt: planNow } },
      { upsert: true },
    );

    seededModelsCount++;
  }

  // ۵. منوها و مگامنوهای دقیق
  const domesticMegaMenus = BRANDS.filter(
    (b) => b.productType === 'domestic',
  ).map((b, idx) => ({
    _id: `mega-dom-${idx + 1}`,
    title: b.megaTitle,
    name: b.name,
    slug: b.slug,
    url: `/product/${b.slug}`,
    order: idx + 1,
  }));

  const importedMegaMenus = BRANDS.filter(
    (b) => b.productType === 'imported',
  ).map((b, idx) => ({
    _id: `mega-imp-${idx + 1}`,
    title: b.megaTitle,
    name: b.name,
    slug: b.slug,
    url: `/product/${b.slug}`,
    order: idx + 1,
  }));

  const menus = [
    {
      title: 'فروش اقساطی خودرو',
      name: 'فروش اقساطی خودرو',
      url: '/',
      order: 1,
      isActive: true,
      subMenus: [],
    },
    {
      title: 'محصولات',
      name: 'محصولات',
      url: '/product',
      order: 2,
      isActive: true,
      subMenus: [
        {
          _id: 'sub-domestic',
          title: 'خودروهای داخلی',
          url: '/catproduct/فروش-اقساطی-خودروهای-داخلی',
          order: 1,
          megaMenus: domesticMegaMenus,
        },
        {
          _id: 'sub-imported',
          title: 'خودروهای وارداتی',
          url: '/catproduct/فروش-اقساطی-خودروهای-خارجی',
          order: 2,
          megaMenus: importedMegaMenus,
        },
      ],
    },
    {
      title: 'اخبار',
      name: 'اخبار',
      url: '/catnews/اخبار-روز-خودرو',
      order: 3,
      isActive: true,
      // منوی اخبار در سایت مرجع یک زیرمنوی مستقل «اخبار روز خودرو» دارد.
      subMenus: [
        {
          _id: 'sub-news-daily',
          title: 'اخبار روز خودرو',
          url: '/catnews/اخبار-روز-خودرو',
          order: 1,
          megaMenus: [],
        },
      ],
    },
    {
      title: 'مقالات',
      name: 'مقالات',
      url: '/catarticle/معرفی-خودرو-ها',
      order: 4,
      isActive: true,
      subMenus: [
        {
          _id: 'sub-articles',
          title: 'دسته‌بندی مقالات',
          url: '/catarticle/معرفی-خودرو-ها',
          order: 1,
          megaMenus: [
            { _id: 'article-cat-1', title: 'سود وام در ایران کمتر از ژاپن است', url: '/catarticle/سود-وام-در-ایران-کمتر-از-ژاپن-است', order: 1 },
            { _id: 'article-cat-2', title: 'کلاهبرداری لیزینگ‌ها', url: '/catarticle/کلاهبرداری-لیزینگ-ها', order: 2 },
            { _id: 'article-cat-3', title: 'معرفی خودروها', url: '/catarticle/معرفی-خودرو-ها', order: 3 },
            { _id: 'article-cat-4', title: 'لیزینگ خودرو', url: '/catarticle/لیزینگ خودرو', order: 4 },
            { _id: 'article-cat-5', title: 'مقالات مربوط به نحوه رانندگی', url: '/catarticle/مقالات-مربوط-به-نحوه-رانندگی', order: 5 },
            { _id: 'article-cat-6', title: 'مقالات نگهداری خودرو', url: '/catarticle/مقالات-نگهداری-خودرو', order: 6 },
            { _id: 'article-cat-7', title: 'توصیه‌های خرید خودرو', url: '/catarticle/توصیه-های-خرید-خودرو', order: 7 },
            { _id: 'article-cat-8', title: 'مقالات تکنولوژی خودروها', url: '/catarticle/مقالات-تکنولوژی-خودروها', order: 8 },
            { _id: 'article-cat-9', title: 'مقالات آموزشی فنی', url: '/catarticle/مقالات-آموزشی-فنی', order: 9 },
            { _id: 'article-cat-10', title: 'مقالات آموزشی خودرو', url: '/catarticle/مقالات-آموزشی-خودرو', order: 10 },
          ],
        },
      ],
    },
    {
      title: 'درباره ما',
      name: 'درباره ما',
      url: '/content/AboutUs',
      order: 5,
      isActive: true,
      subMenus: [],
    },
    {
      title: 'تماس با ما',
      name: 'تماس با ما',
      url: '/content/Contact-Us',
      order: 6,
      isActive: true,
      subMenus: [],
    },
  ];

  for (const menu of menus) {
    const existingMenu = await MenuDoc.collection.findOne({ url: menu.url });
    if (existingMenu) continue;
    const menuId = new Types.ObjectId();

    const embeddedSubMenus: any[] = [];
    for (const sub of menu.subMenus || []) {
      const subMenuId = new Types.ObjectId();
      const embeddedMegaMenus = (sub.megaMenus || []).map((mega: any) => ({
        ...mega, _id: new Types.ObjectId(), isActive: true,
      }));
      embeddedSubMenus.push({
        ...sub, _id: subMenuId, isActive: true, megaMenus: embeddedMegaMenus,
      });

      await SubMenuDoc.collection.insertOne({
        _id: subMenuId, menu: menuId, title: sub.title, url: sub.url || '',
        icon: 'icon' in sub ? (sub.icon || '') : '',
        order: sub.order || 0, isActive: true,
        createdAt: new Date(), updatedAt: new Date(),
      });

      if (embeddedMegaMenus.length) {
        await MegaMenuDoc.collection.insertMany(embeddedMegaMenus.map((mega: any) => ({
          _id: mega._id, subMenu: subMenuId, title: mega.title,
          url: mega.url || '', image: mega.image || '', badge: mega.badge || '',
          order: mega.order || 0, isActive: true,
          createdAt: new Date(), updatedAt: new Date(),
        })));
      }
    }

    const menuNow = new Date();
    await MenuDoc.collection.insertOne({
      _id: menuId, title: menu.title, name: menu.name, url: menu.url,
      order: menu.order, isActive: menu.isActive !== false,
      subMenus: embeddedSubMenus, createdAt: menuNow, updatedAt: menuNow,
    });
  }

  // ۵. ثبت فوتر پیش‌فرض
  const footerNow = new Date();
  await FooterDoc.collection.updateOne(
    { siteName: DEFAULT_FOOTER_SEED.siteName },
    { $setOnInsert: { ...DEFAULT_FOOTER_SEED, createdAt: footerNow, updatedAt: footerNow } },
    { upsert: true },
  );

  // Remove only the retired loan-calculator link from existing footer documents.
  const existingFooters = await FooterDoc.collection.find({}, { projection: { columns: 1 } }).toArray();
  for (const footer of existingFooters) {
    if (!Array.isArray(footer.columns)) continue;
    let changed = false;
    const columns = footer.columns.map((column: any) => {
      if (!Array.isArray(column?.links)) return column;
      const links = column.links.filter((link: any) => {
        const shouldRemove = link?.url === '/content/loan-calculator' || String(link?.title || '').trim() === 'محاسبه‌گر اقساط وام خودرو';
        if (shouldRemove) changed = true;
        return !shouldRemove;
      });
      return { ...column, links };
    });
    if (changed) {
      await FooterDoc.collection.updateOne({ _id: footer._id }, { $set: { columns, updatedAt: new Date() } });
    }
  }

  console.log('Seed completed successfully:', {
    domesticBrands: BRANDS.filter((b) => b.productType === 'domestic').length,
    importedBrands: BRANDS.filter((b) => b.productType === 'imported').length,
    totalBrands: BRANDS.length,
    models: seededModelsCount,
    plans: seededModelsCount,
    menus: menus.length,
    footer: 1,
  });

  await mongoose.disconnect();
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}