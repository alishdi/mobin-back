import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  InstallmentPlan,
  InstallmentPlanDocument,
} from '../catalog/schemas/installment-plan.schema';

function toPersianSlug(input: string): string {
  return String(input || '')
    .trim()
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

@Injectable()
export class ClientApiService {
  constructor(
    @InjectModel('ProductType')
    private readonly productTypeModel: Model<any>,
    @InjectModel('Brand')
    private readonly brandModel: Model<any>,
    @InjectModel('Car')
    private readonly carModel: Model<any>,
    @InjectModel('CarModel')
    private readonly carModelEntity: Model<any>,
    @InjectModel(InstallmentPlan.name)
    private readonly installmentPlanModel: Model<InstallmentPlanDocument>,
  ) {}

  async getMenus() {
    return [];
  }

  async getShowcase(params: {
    productType?: 'domestic' | 'imported';
    brandId?: string;
    brandSlug?: string;
    page?: number;
    limit?: number;
  }) {
    const brandQuery: Record<string, any> = { isActive: true };

    if (params.brandId && Types.ObjectId.isValid(params.brandId)) {
      brandQuery._id = new Types.ObjectId(params.brandId);
    }

    if (params.brandSlug) {
      const decoded = decodeURIComponent(params.brandSlug).trim();
      const normalized = toPersianSlug(decoded);
      const stripped = toPersianSlug(
        decoded.replace(/^(برند-|فروش-اقساطی-|فروش-اقساط-)/u, ''),
      );
      const cleanName = decoded
        .replace(/^فروش\s*اقساطی?\s*/u, '')
        .replace(/-/g, ' ')
        .trim();

      brandQuery.$or = [
        { slug: decoded },
        { slug: normalized },
        { slug: stripped },
        { slug: toPersianSlug(`برند-${stripped}`) },
        { slug: toPersianSlug(`فروش-اقساطی-${stripped}`) },
        { slug: toPersianSlug(`فروش-اقساط-${stripped}`) },
        { name: decoded },
        { name: cleanName },
      ];
    }

    if (params.productType) {
      brandQuery.productType = params.productType;
    }

    const rawBrand: any = await this.brandModel
      .findOne(brandQuery)
      .lean()
      .exec();

    const brand: any = Array.isArray(rawBrand)
      ? rawBrand[0] || null
      : rawBrand || null;

    if (!brand) {
      throw new NotFoundException('برند مورد نظر یافت نشد');
    }

    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));

    const carFilter: Record<string, any> = {
      brand: brand._id,
      isActive: true,
    };
    if (params.productType) {
      carFilter.productType = params.productType;
    }

    const [totalDocs, rawCars, rawProductType] = await Promise.all([
      this.carModel.countDocuments(carFilter).exec(),
      this.carModel
        .find(carFilter)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.productTypeModel
        .findOne({ code: brand.productType, isActive: true })
        .lean()
        .exec(),
    ]);

    const productTypeDoc: Record<string, any> | null = Array.isArray(
      rawProductType,
    )
      ? rawProductType[0] || null
      : (rawProductType as Record<string, any>) || null;

    const carsList: any[] = Array.isArray(rawCars) ? rawCars : [];
    const carIds = carsList.map((c: any) => c._id);

    const rawModels: any[] = carIds.length
      ? await this.carModelEntity
          .find({ car: { $in: carIds }, isActive: true })
          .lean()
          .exec()
      : [];

    const allModels: any[] = Array.isArray(rawModels) ? rawModels : [];
    const modelIds = allModels.map((m: any) => m._id);

    const rawPlans: any[] = modelIds.length
      ? await this.installmentPlanModel
          .find({ carModel: { $in: modelIds }, isActive: true })
          .lean()
          .exec()
      : [];

    const allPlans: any[] = Array.isArray(rawPlans) ? rawPlans : [];

    const planByModelId = new Map<string, any>();
    for (const plan of allPlans) {
      const tiers = Array.isArray(plan.tiers)
        ? plan.tiers
            .map((t: any) => {
              const after2 =
                t.secondDownPaymentAfter2Months ??
                t.secondDownPayment ??
                plan.secondDownPaymentAfter2Months ??
                0;
              const after7 =
                t.secondDownPaymentAfter7Months ??
                t.secondDownPaymentAfter2Months ??
                t.secondDownPayment ??
                plan.secondDownPaymentAfter7Months ??
                after2;

              return {
                months: Number(t.months),
                monthlyInstallment: Number(t.monthlyInstallment),
                secondDownPaymentAfter2Months: Number(after2),
                secondDownPaymentAfter7Months: Number(after7),
              };
            })
            .sort((a: any, b: any) => a.months - b.months)
        : [];

      planByModelId.set(plan.carModel.toString(), {
        _id: plan._id,
        carModel: plan.carModel,
        firstDownPayment: Number(plan.firstDownPayment || 0),
        guarantorStatus: plan.guarantorStatus || 'بدون ضامن',
        deliveryStatus: plan.deliveryStatus || 'تحویل یک‌ساعته',
        isActive: Boolean(plan.isActive),
        tiers,
      });
    }

    const modelsByCarId = new Map<string, any[]>();
    for (const mdl of allModels) {
      const cId = mdl.car.toString();
      if (!modelsByCarId.has(cId)) {
        modelsByCarId.set(cId, []);
      }
      modelsByCarId.get(cId)!.push({
        _id: mdl._id,
        title: mdl.title,
        slug: mdl.slug,
        year: mdl.year,
        price: mdl.price,
        mileageStatus: mdl.mileageStatus,
        options: mdl.options || [],
        isAvailable: mdl.isAvailable,
        installmentPlan: planByModelId.get(mdl._id.toString()) || null,
      });
    }

    const cars = carsList.map((car: any) => ({
      _id: car._id,
      name: car.name,
      slug: car.slug,
      image: car.image || '',
      productType: car.productType,
      models: modelsByCarId.get(car._id.toString()) || [],
    }));

    const totalPages = Math.max(1, Math.ceil(totalDocs / limit));

    return {
      productType: productTypeDoc
        ? {
            _id: productTypeDoc._id,
            code: productTypeDoc.code,
            title: productTypeDoc.title,
            slug: productTypeDoc.slug,
          }
        : { code: brand.productType },
      brand: {
        _id: brand._id,
        name: brand.name,
        slug: brand.slug,
        logo: brand.logo || '',
        productType: brand.productType,
      },
      cars,
      pagination: {
        totalDocs,
        limit,
        totalPages,
        page,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getBrandShowcaseSection(params?: {
    productType?: 'domestic' | 'imported';
  }) {
    const [rawTypes, rawBrands, rawMenus] = await Promise.all([
      this.productTypeModel
        .find({ isActive: true })
        .sort({ order: 1 })
        .lean()
        .exec(),
      this.brandModel.find({ isActive: true }).sort({ name: 1 }).lean().exec(),
      this.productTypeModel.db
        .collection('menus')
        .find({ isActive: { $ne: false } })
        .sort({ order: 1 })
        .toArray()
        .catch(() => []),
    ]);

    const typesList: any[] = Array.isArray(rawTypes) ? rawTypes : [];
    const brandsList: any[] = Array.isArray(rawBrands) ? rawBrands : [];
    const menusList: any[] = Array.isArray(rawMenus) ? rawMenus : [];

    const normalizeText = (val: any) =>
      String(val || '')
        .replace(/\u200c/g, ' ')
        .replace(
          /^(برند-|فروش-اقساطی-|فروش-اقساط-|فروش\s*اقساطی?\s*)/iu,
          '',
        )
        .replace(/-/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();

    const extractSlugFromUrl = (rawUrl: string): string => {
      const cleanPath = rawUrl.replace(/^https?:\/\/[^/]+/i, '').split('?')[0];
      const match = cleanPath.match(/\/product\/([^/]+)/i);
      if (match?.[1]) {
        try {
          return decodeURIComponent(match[1]).trim();
        } catch {
          return match[1].trim();
        }
      }
      return cleanPath.replace(/^\/+|\/+$/g, '');
    };

    const megaEntries: Array<{
      title: string;
      normalizedTitle: string;
      url: string;
      slug: string;
    }> = [];

    for (const menu of menusList) {
      for (const sub of menu?.subMenus || []) {
        for (const mega of sub?.megaMenus || []) {
          const megaTitle = String(mega?.title || mega?.name || '').trim();
          const megaUrl = String(mega?.url || '').trim();
          const megaSlug =
            String(mega?.slug || '').trim() ||
            (megaUrl && megaUrl !== '#' ? extractSlugFromUrl(megaUrl) : '');

          if (megaTitle || megaUrl || megaSlug) {
            megaEntries.push({
              title: megaTitle,
              normalizedTitle: normalizeText(megaTitle || megaSlug),
              url: megaUrl,
              slug: megaSlug,
            });
          }
        }
      }
    }

    const normalizeCode = (raw: any): 'domestic' | 'imported' => {
      const val = String(raw || '').toLowerCase().trim();
      if (
        val === 'imported' ||
        val === 'foreign' ||
        val.includes('خارج') ||
        val.includes('واردات')
      ) {
        return 'imported';
      }
      return 'domestic';
    };

    const typeDocByCode = new Map<string, any>();
    for (const t of typesList) {
      const code = normalizeCode(t.code || t.slug || t.title);
      if (!typeDocByCode.has(code)) {
        typeDocByCode.set(code, t);
      }
    }

    const brandsByCode: Record<'domestic' | 'imported', any[]> = {
      domestic: [],
      imported: [],
    };

    for (const b of brandsList) {
      const code = normalizeCode(b.productType || b.type || b.category);
      const brandName = String(b.name || b.title || b.label || '').trim();
      const normBrand = normalizeText(brandName || b.slug);

      const matchedMega = megaEntries.find(
        (m) =>
          (normBrand && m.normalizedTitle === normBrand) ||
          (normBrand && m.normalizedTitle.includes(normBrand)) ||
          (b.slug && m.slug === String(b.slug).trim()),
      );

      const finalSlug = matchedMega?.slug || String(b.slug || '').trim();
      const finalUrl =
        matchedMega?.url && matchedMega.url !== '#'
          ? matchedMega.url
          : finalSlug
            ? `/product/${finalSlug}`
            : '';

      brandsByCode[code].push({
        _id: b._id,
        name: brandName,
        title: brandName,
        slug: finalSlug,
        url: finalUrl,
        megaUrl: matchedMega?.url || '',
        logo: b.logo || b.image || '',
        productType: code,
        metaTitle: b.metaTitle || '',
        metaDescription: b.metaDescription || '',
        canonicalUrl: b.canonicalUrl || '',
        keywords: Array.isArray(b.keywords) ? b.keywords : [],
      });
    }

    const baseGroups: Array<{
      code: 'domestic' | 'imported';
      title: string;
      slug: string;
    }> = [
      {
        code: 'domestic',
        title: typeDocByCode.get('domestic')?.title || 'خودروهای داخلی',
        slug: typeDocByCode.get('domestic')?.slug || 'domestic',
      },
      {
        code: 'imported',
        title: typeDocByCode.get('imported')?.title || 'خودروهای خارجی',
        slug: typeDocByCode.get('imported')?.slug || 'imported',
      },
    ];

    const groups = baseGroups
      .filter((g) => !params?.productType || g.code === params.productType)
      .map((g) => {
        const doc = typeDocByCode.get(g.code);
        return {
          _id: doc?._id || g.code,
          code: g.code,
          title: g.title,
          slug: g.slug,
          description: doc?.description || '',
          order: Number(doc?.order || 0),
          metaTitle: doc?.metaTitle || '',
          metaDescription: doc?.metaDescription || '',
          canonicalUrl: doc?.canonicalUrl || '',
          keywords: Array.isArray(doc?.keywords) ? doc.keywords : [],
          brands: brandsByCode[g.code],
        };
      });

    return {
      groups,
      brands: params?.productType
        ? brandsByCode[params.productType]
        : [...brandsByCode.domestic, ...brandsByCode.imported],
    };
  }

  async getInstallmentFinder(params: {
    maxMonthlyInstallment?: number;
    months?: number;
    productType?: 'domestic' | 'imported';
    brandSlug?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));

    let maxMonthly: number | null = null;
    if (
      params.maxMonthlyInstallment !== undefined &&
      params.maxMonthlyInstallment !== null
    ) {
      const parsed = Number(params.maxMonthlyInstallment);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new BadRequestException(
          'مبلغ maxMonthlyInstallment باید بزرگ‌تر از صفر باشد',
        );
      }
      maxMonthly = parsed;
    }

    const targetMonths =
      params.months && Number(params.months) > 0
        ? Math.floor(Number(params.months))
        : null;

    const activeBrands = await this.brandModel
      .find({ isActive: true })
      .lean()
      .exec();

    const brandsList: any[] = Array.isArray(activeBrands) ? activeBrands : [];
    const brandById = new Map<string, any>();
    for (const b of brandsList) {
      brandById.set(String(b._id), b);
    }

    let matchedBrandIds: Types.ObjectId[] | null = null;
    if (params.brandSlug) {
      const decoded = decodeURIComponent(params.brandSlug).trim();
      const normalized = toPersianSlug(decoded);
      const stripped = toPersianSlug(
        decoded.replace(/^(برند-|فروش-اقساطی-|فروش-اقساط-)/u, ''),
      );
      const cleanName = decoded
        .replace(/^فروش\s*اقساطی?\s*/u, '')
        .replace(/-/g, ' ')
        .trim();

      const candidateSlugs = new Set(
        [
          decoded,
          normalized,
          stripped,
          toPersianSlug(`برند-${stripped}`),
          toPersianSlug(`فروش-اقساطی-${stripped}`),
          toPersianSlug(`فروش-اقساط-${stripped}`),
        ].filter(Boolean),
      );

      const filteredBrands = brandsList.filter((b: any) => {
        const bSlug = String(b?.slug || '').trim();
        const bName = String(b?.name || '').trim();
        return (
          (bSlug && candidateSlugs.has(bSlug)) ||
          bName === decoded ||
          (cleanName && bName === cleanName)
        );
      });

      matchedBrandIds = filteredBrands.map((b: any) => b._id);
      if (matchedBrandIds.length === 0) {
        return {
          items: [],
          pagination: {
            totalDocs: 0,
            limit,
            totalPages: 0,
            page,
            hasNextPage: false,
            hasPrevPage: page > 1,
          },
        };
      }
    }

    const carFilter: Record<string, any> = { isActive: true };
    if (params.productType) {
      carFilter.productType = params.productType;
    }
    if (matchedBrandIds) {
      carFilter.brand = { $in: matchedBrandIds };
    }

    const rawCars: any[] = await this.carModel
      .find(carFilter)
      .sort({ createdAt: 1 })
      .lean()
      .exec();

    const carsList: any[] = Array.isArray(rawCars) ? rawCars : [];
    if (carsList.length === 0) {
      return {
        items: [],
        pagination: {
          totalDocs: 0,
          limit,
          totalPages: 0,
          page,
          hasNextPage: false,
          hasPrevPage: page > 1,
        },
      };
    }

    const carById = new Map<string, any>();
    const carIds = carsList.map((c: any) => {
      carById.set(String(c._id), c);
      return c._id;
    });

    const rawModels: any[] = await this.carModelEntity
      .find({
        car: { $in: carIds },
        isActive: { $ne: false },
        isAvailable: { $ne: false },
      })
      .sort({ createdAt: 1 })
      .lean()
      .exec();

    const allModels: any[] = Array.isArray(rawModels) ? rawModels : [];
    if (allModels.length === 0) {
      return {
        items: [],
        pagination: {
          totalDocs: 0,
          limit,
          totalPages: 0,
          page,
          hasNextPage: false,
          hasPrevPage: page > 1,
        },
      };
    }

    const modelIds = allModels.map((m: any) => m._id);
    const rawPlans: any[] = await this.installmentPlanModel
      .find({ carModel: { $in: modelIds }, isActive: { $ne: false } })
      .lean()
      .exec();

    const planByModelId = new Map<string, any>();
    for (const plan of Array.isArray(rawPlans) ? rawPlans : []) {
      planByModelId.set(String(plan.carModel), plan);
    }

    const matchedItems: any[] = [];

    for (const mdl of allModels) {
      const carDoc = carById.get(String(mdl.car));
      const brandDoc = carDoc ? brandById.get(String(carDoc.brand)) : null;

      const originType: 'domestic' | 'imported' =
        mdl.productType === 'imported' ||
        carDoc?.productType === 'imported' ||
        brandDoc?.productType === 'imported'
          ? 'imported'
          : 'domestic';

      if (params.productType && originType !== params.productType) {
        continue;
      }

      const plan = planByModelId.get(String(mdl._id));
      const cashPrice = Number(mdl.price || 0);

      let tiers = Array.isArray(plan?.tiers)
        ? plan.tiers
            .map((t: any) => ({
              months: Number(t.months),
              monthlyInstallment: Number(t.monthlyInstallment),
              secondDownPaymentAfter2Months: Number(
                t.secondDownPaymentAfter2Months ??
                  t.secondDownPayment ??
                  plan?.secondDownPaymentAfter2Months ??
                  0,
              ),
              secondDownPaymentAfter7Months: Number(
                t.secondDownPaymentAfter7Months ??
                  t.secondDownPaymentAfter2Months ??
                  t.secondDownPayment ??
                  plan?.secondDownPaymentAfter7Months ??
                  0,
              ),
            }))
            .filter(
              (t: any) =>
                Number.isFinite(t.months) &&
                t.months > 0 &&
                Number.isFinite(t.monthlyInstallment) &&
                t.monthlyInstallment > 0,
            )
            .sort((a: any, b: any) => a.months - b.months)
        : [];

      if (tiers.length === 0 && cashPrice > 0) {
        const firstDown = Math.round(cashPrice * 0.35);
        const second2 = Math.round(cashPrice * 0.1);
        const second7 = Math.round(cashPrice * 0.05);
        const principal = Math.max(0, cashPrice - firstDown - second2 - second7);

        tiers = [12, 24, 36, 48, 60, 72].map((m) => ({
          months: m,
          monthlyInstallment: Math.round((principal * 1.22) / m),
          secondDownPaymentAfter2Months: second2,
          secondDownPaymentAfter7Months: second7,
        }));
      }

      if (targetMonths !== null) {
        tiers = tiers.filter((t: any) => t.months === targetMonths);
      }

      if (maxMonthly !== null) {
        tiers = tiers.filter((t: any) => t.monthlyInstallment <= maxMonthly);
      }

      if (tiers.length === 0) {
        continue;
      }

      const sortedByBudget = [...tiers].sort(
        (a: any, b: any) => b.monthlyInstallment - a.monthlyInstallment,
      );
      const bestTier = sortedByBudget[0];

      const firstDownPayment =
        Number(plan?.firstDownPayment || 0) || Math.round(cashPrice * 0.35);

      matchedItems.push({
        _id: mdl._id,
        title: mdl.title,
        slug: mdl.slug,
        year: mdl.year,
        price: cashPrice,
        mileageStatus: mdl.mileageStatus,
        options: mdl.options || [],
        isAvailable: mdl.isAvailable,
        productType: originType,
        brand: brandDoc
          ? {
              _id: brandDoc._id,
              name: brandDoc.name,
              slug: brandDoc.slug,
            }
          : null,
        car: carDoc
          ? {
              _id: carDoc._id,
              name: carDoc.name,
              slug: carDoc.slug,
              image: carDoc.image || '',
            }
          : null,
        installmentPlan: {
          _id: plan?._id || null,
          carModel: mdl._id,
          firstDownPayment,
          guarantorStatus: plan?.guarantorStatus || 'بدون ضامن',
          deliveryStatus: plan?.deliveryStatus || 'تحویل یک‌ساعته',
          matchedMonths: bestTier.months,
          matchedMonthlyInstallment: bestTier.monthlyInstallment,
          tiers,
        },
      });
    }

    matchedItems.sort(
      (a, b) =>
        b.installmentPlan.matchedMonthlyInstallment -
        a.installmentPlan.matchedMonthlyInstallment,
    );

    const totalDocs = matchedItems.length;
    const totalPages = totalDocs === 0 ? 0 : Math.ceil(totalDocs / limit);
    const startIndex = (page - 1) * limit;
    const items = matchedItems.slice(startIndex, startIndex + limit);

    return {
      items,
      pagination: {
        totalDocs,
        limit,
        totalPages,
        page,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}