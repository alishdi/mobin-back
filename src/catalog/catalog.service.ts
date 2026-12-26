import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, PaginateOptions, Types } from 'mongoose';
import { ProductType, ProductTypeDocument } from './schemas/product-type.schema';
import { Brand, BrandDocument } from './schemas/brand.schema';
import { Car, CarDocument } from './schemas/car.schema';
import { CarModel, CarModelDocument } from './schemas/car-model.schema';
import {
  InstallmentPlan,
  InstallmentPlanDocument,
} from './schemas/installment-plan.schema';

export interface PaginatedResult<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

type PaginateModel<T> = Model<T> & {
  paginate?: (
    query: FilterQuery<T>,
    options: PaginateOptions,
  ) => Promise<PaginatedResult<T>>;
};
export interface ProductTypeListItem {
  _id: unknown;
  title: string;
  slug: string;
  code: 'domestic' | 'imported';
  description?: string;
  order?: number;
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  keywords?: string[];
  isActive: boolean;
  brands: unknown[];
}


function toPersianSlug(input: string): string {
  return String(input || '')
    .trim()
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeExternalCode(code: unknown): string | undefined {
  if (code === undefined || code === null) return undefined;
  const clean = String(code).trim();
  return clean.length > 0 ? clean : undefined;
}

function buildPaginateOptions(
  page: number,
  limit: number,
  sort: Record<string, 1 | -1> = { createdAt: 1 },
): PaginateOptions {
  return {
    page,
    limit,
    sort,
    lean: true,
  };
}

@Injectable()
export class CatalogService {
  constructor(
    @InjectModel(ProductType.name)
    private readonly productTypeModel: PaginateModel<ProductTypeDocument>,
    @InjectModel(Brand.name)
    private readonly brandModel: PaginateModel<BrandDocument>,
    @InjectModel(Car.name)
    private readonly carModel: PaginateModel<CarDocument>,
    @InjectModel(CarModel.name)
    private readonly carModelEntity: Model<CarModelDocument>,
    @InjectModel(InstallmentPlan.name)
    private readonly installmentPlanModel: Model<InstallmentPlanDocument>,
  ) { }

  async searchModels(query: string, page = 1, limit = 20) {
    const term = String(query || '').trim();
    if (!term) return { items: [], page: 1, limit, total: 0, totalPages: 0 };
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(50, Number(limit) || 20));
    const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const filter = { isActive: true, $or: [{ title: rx }, { slug: rx }, { externalCode: rx }] };
    const [items, total] = await Promise.all([
      this.carModelEntity.find(filter).populate('car', 'name slug image').populate('brand', 'name slug').sort({ updatedAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
      this.carModelEntity.countDocuments(filter),
    ]);
    return { items, page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) };
  }

  async getProductTypes(query?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<ProductTypeListItem>> {
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query?.limit) || 50));

    const [productTypes, brands] = await Promise.all([
      this.productTypeModel
        .find({ isActive: true })
        .sort({ order: 1 })
        .lean()
        .exec(),
      this.brandModel.find({ isActive: true }).sort({ name: 1 }).lean().exec(),
    ]);

    const brandsByType = new Map<string, unknown[]>();
    for (const brand of brands) {
      const key = String(brand.productType || '');
      if (!brandsByType.has(key)) {
        brandsByType.set(key, []);
      }
      brandsByType.get(key)!.push(brand);
    }

    const enriched: ProductTypeListItem[] = productTypes.map((pt) => ({
      _id: pt._id,
      title: pt.title,
      slug: pt.slug,
      code: pt.code,
      description: pt.description,
      order: Number(pt.order || 0),
      metaTitle: pt.metaTitle || '',
      metaDescription: pt.metaDescription || '',
      canonicalUrl: pt.canonicalUrl || '',
      keywords: Array.isArray(pt.keywords) ? pt.keywords : [],
      isActive: Boolean(pt.isActive),
      brands: brandsByType.get(String(pt.code)) || [],
    }));

    const start = (page - 1) * limit;
    const docs = enriched.slice(start, start + limit);

    return {
      docs,
      totalDocs: enriched.length,
      limit,
      totalPages: Math.max(1, Math.ceil(enriched.length / limit)),
      page,
      hasNextPage: start + limit < enriched.length,
      hasPrevPage: page > 1,
    };
  }

  async getBrands(params?: { productType?: 'domestic' | 'imported' }) {
    const cleanType = String(params?.productType || '')
      .trim()
      .toLowerCase();

    const filter: FilterQuery<BrandDocument> = {};
    if (cleanType === 'domestic' || cleanType === 'imported') {
      filter.productType = cleanType;
    }

    const brands = await this.brandModel
      .find(filter)
      .sort({ name: 1 })
      .lean()
      .exec();

    return {
      ok: true,
      total: brands.length,
      items: brands,
    };
  }

  async getBrandProductsWithInstallments(params: {
    productType?: 'domestic' | 'imported';
    brandId?: string;
    brandSlug?: string;
    page?: number;
    limit?: number;
  }) {
    const brandQuery: FilterQuery<BrandDocument> = { isActive: true };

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

    const brand = await this.brandModel.findOne(brandQuery).lean().exec();
    if (!brand) {
      throw new NotFoundException('برند مورد نظر یافت نشد');
    }

    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));

    const carFilter: FilterQuery<CarDocument> = {
      brand: brand._id,
      isActive: true,
    };
    if (params.productType) {
      carFilter.productType = params.productType;
    }

    const paginatedCars = this.carModel.paginate
      ? await this.carModel.paginate(
        carFilter,
        buildPaginateOptions(page, limit, { createdAt: 1 }),
      )
      : await this.fallbackPaginate(this.carModel, carFilter, page, limit);

    const rawCars = paginatedCars?.docs || [];
    const carIds = rawCars.map((c) => c._id);

    const allModels = carIds.length
      ? await this.carModelEntity
        .find({ car: { $in: carIds }, isActive: true })
        .lean()
        .exec()
      : [];

    const modelIds = allModels.map((m) => m._id);

    const allPlans = modelIds.length
      ? await this.installmentPlanModel
        .find({ carModel: { $in: modelIds }, isActive: true })
        .lean()
        .exec()
      : [];

    const planByModelId = new Map<string, any>();
    for (const plan of allPlans) {
      const tiers = Array.isArray(plan.tiers)
        ? plan.tiers
          .map((t) => ({
            months: Number(t.months),
            monthlyInstallment: Number(t.monthlyInstallment),
            secondDownPaymentAfter2Months: Number(
              t.secondDownPaymentAfter2Months ?? 0,
            ),
            secondDownPaymentAfter7Months: Number(
              t.secondDownPaymentAfter7Months ?? 0,
            ),
          }))
          .sort((a, b) => a.months - b.months)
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
        externalCode: mdl.externalCode || null,
        title: mdl.title,
        slug: mdl.slug,
        year: mdl.year,
        price: mdl.price,
        mileageStatus: mdl.mileageStatus,
        options: mdl.options || [],
        metaTitle: mdl.metaTitle || '',
        metaDescription: mdl.metaDescription || '',
        canonicalUrl: mdl.canonicalUrl || '',
        keywords: Array.isArray(mdl.keywords) ? mdl.keywords : [],
        isAvailable: mdl.isAvailable,
        installmentPlan: planByModelId.get(mdl._id.toString()) || null,
      });
    }

    const cars = rawCars.map((car) => ({
      _id: car._id,
      name: car.name,
      slug: car.slug,
      image: car.image || '',
      productType: car.productType,
      models: modelsByCarId.get(car._id.toString()) || [],
    }));

    const productTypeDoc = await this.productTypeModel
      .findOne({ code: brand.productType, isActive: true })
      .lean()
      .exec();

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
        metaTitle: brand.metaTitle || '',
        metaDescription: brand.metaDescription || '',
        canonicalUrl: brand.canonicalUrl || '',
        keywords: Array.isArray(brand.keywords) ? brand.keywords : [],
      },
      cars,
      pagination: {
        totalDocs: paginatedCars?.totalDocs ?? cars.length,
        limit: paginatedCars?.limit ?? limit,
        totalPages: paginatedCars?.totalPages ?? 1,
        page: paginatedCars?.page ?? page,
        hasNextPage: Boolean(paginatedCars?.hasNextPage),
        hasPrevPage: Boolean(paginatedCars?.hasPrevPage),
      },
    };
  }

  private async fallbackPaginate<T>(
    model: Model<T>,
    filter: FilterQuery<T>,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<T>> {
    const [totalDocs, docs] = await Promise.all([
      model.countDocuments(filter).exec(),
      model
        .find(filter)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<T[]>()
        .exec(),
    ]);
    const totalPages = Math.max(1, Math.ceil(totalDocs / limit));
    return {
      docs,
      totalDocs,
      limit,
      totalPages,
      page,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  // --- متدهای مدیریت (Admin) ---

  async createBrand(dto: Partial<Brand>) {
    const slug = toPersianSlug(dto.slug || `برند-${dto.name || ''}`);
    const created = await this.brandModel.create({
      ...dto,
      slug,
      isActive: dto.isActive ?? true,
    });

    if (dto.productType) {
      await this.productTypeModel
        .updateOne(
          { code: dto.productType },
          { $addToSet: { brands: created._id } },
        )
        .exec();
    }

    return created;
  }

  async updateBrand(id: string, dto: Partial<Brand>) {
    const updateData: Record<string, any> = { ...dto };
    if (dto.slug) {
      updateData.slug = toPersianSlug(dto.slug);
    }
    const updated = await this.brandModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('برند یافت نشد');
    return updated;
  }

  async deleteBrand(id: string) {
    const deleted = await this.brandModel.findByIdAndDelete(id).lean().exec();
    if (!deleted) throw new NotFoundException('برند یافت نشد');
    return { deleted: true, _id: id };
  }

  async createCar(dto: Partial<Car>) {
    const slug = toPersianSlug(dto.slug || `خودرو-${dto.name || ''}`);
    const created = await this.carModel.create({
      ...dto,
      slug,
      isActive: dto.isActive ?? true,
    });

    if (dto.brand) {
      await this.brandModel
        .updateOne({ _id: dto.brand }, { $addToSet: { cars: created._id } })
        .exec();
    }

    return created;
  }

  async updateCar(id: string, dto: Partial<Car>) {
    const updateData: Record<string, any> = { ...dto };
    if (dto.slug) {
      updateData.slug = toPersianSlug(dto.slug);
    }
    const updated = await this.carModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('خودرو یافت نشد');
    return updated;
  }

  async deleteCar(id: string) {
    const deleted = await this.carModel.findByIdAndDelete(id).lean().exec();
    if (!deleted) throw new NotFoundException('خودرو یافت نشد');
    return { deleted: true, _id: id };
  }

  async createCarModel(dto: Partial<CarModel>) {
    const slug = toPersianSlug(dto.slug || `مدل-${dto.title || ''}`);
    const externalCode = normalizeExternalCode(dto.externalCode);

    const payload: Record<string, any> = {
      ...dto,
      slug,
      isActive: dto.isActive ?? true,
      isAvailable: dto.isAvailable ?? true,
    };

    if (externalCode) {
      payload.externalCode = externalCode;
    } else {
      delete payload.externalCode;
    }

    const created = await this.carModelEntity.create(payload);

    if (dto.car) {
      await this.carModel
        .updateOne({ _id: dto.car }, { $addToSet: { models: created._id } })
        .exec();
    }

    return created;
  }

  async updateCarModel(id: string, dto: Partial<CarModel>) {
    const updateData: Record<string, any> = { ...dto };
    if (dto.slug) {
      updateData.slug = toPersianSlug(dto.slug);
    }

    if ('externalCode' in dto) {
      const normalized = normalizeExternalCode(dto.externalCode);
      if (normalized) {
        updateData.externalCode = normalized;
      } else {
        delete updateData.externalCode;
        updateData.$unset = { externalCode: 1 };
      }
    }

    const updated = await this.carModelEntity
      .findByIdAndUpdate(id, updateData, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('مدل خودرو یافت نشد');
    return updated;
  }

  async deleteCarModel(id: string) {
    const deleted = await this.carModelEntity
      .findByIdAndDelete(id)
      .lean()
      .exec();
    if (!deleted) throw new NotFoundException('مدل خودرو یافت نشد');

    await this.installmentPlanModel
      .deleteMany({ carModel: deleted._id })
      .exec();
    await this.carModel
      .updateOne({ _id: deleted.car }, { $pull: { models: deleted._id } })
      .exec();

    return { deleted: true, _id: id };
  }

  async upsertInstallmentPlan(dto: Partial<InstallmentPlan>) {
    if (!dto?.carModel || !Types.ObjectId.isValid(String(dto.carModel))) {
      throw new BadRequestException('شناسه carModel معتبر نیست');
    }

    const carModelId = new Types.ObjectId(String(dto.carModel));
    const modelDoc = await this.carModelEntity.findById(carModelId).exec();
    if (!modelDoc) {
      throw new NotFoundException('مدل خودرو مرتبط با پلن اقساط یافت نشد');
    }

    const existing = await this.installmentPlanModel
      .findOne({ carModel: carModelId })
      .exec();

    let savedPlan: InstallmentPlanDocument;
    if (existing) {
      existing.firstDownPayment =
        dto.firstDownPayment ?? existing.firstDownPayment;
      existing.guarantorStatus = dto.guarantorStatus ?? existing.guarantorStatus;
      existing.deliveryStatus = dto.deliveryStatus ?? existing.deliveryStatus;
      existing.tiers = dto.tiers ?? existing.tiers;
      existing.isActive = dto.isActive ?? true;
      savedPlan = await existing.save();
    } else {
      savedPlan = await this.installmentPlanModel.create({
        ...dto,
        carModel: carModelId,
        guarantorStatus: dto.guarantorStatus || 'بدون ضامن',
        deliveryStatus: dto.deliveryStatus || 'تحویل یک‌ساعته',
        isActive: dto.isActive ?? true,
      });
    }

    if (savedPlan?._id) {
      modelDoc.installmentPlan = savedPlan._id as Types.ObjectId;
      await modelDoc.save();
    }

    return savedPlan;
  }

  async getModelBySlug(slug: string) {
    const decoded = decodeURIComponent(String(slug || '')).trim();
    if (!decoded) {
      throw new BadRequestException('اسلاگ مدل خودرو ارسال نشده است');
    }

    // اسلاگ برند نباید با جستجوی legacy به یک مدل تکی resolve شود.
    const reservedBrandSlug = await this.brandModel
      .findOne({ slug: decoded, isActive: true })
      .select('_id')
      .lean()
      .exec();
    if (reservedBrandSlug) {
      throw new NotFoundException('این اسلاگ متعلق به صفحه برند است، نه مدل خودرو');
    }

    const candidates = Array.from(
      new Set([
        decoded,
        decoded.replace(/\s+/g, '-'),
        decoded.replace(/-/g, ' '),
      ]),
    );

    const modelDoc: any = await this.carModelEntity
      .findOne({
        slug: { $in: candidates },
        isActive: { $ne: false },
      })
      .populate({ path: 'car', select: 'name slug image productType brand' })
      .populate({ path: 'brand', select: 'name slug productType' })
      .lean()
      .exec();

    let resolvedModel = modelDoc;
    if (!resolvedModel) {
      const legacySuffix = decoded
        .replace(/^فروش-اقساط(?:ی)?-?/u, '')
        .replace(/^ایران[\s-]+خودرو[\s-]*/u, '')
        .replace(/^(ایران-خودرو|سایپا|کرمان-موتور|هیوندای|کیا|تویوتا|رنو|نیسان|بنز|بی-ام-و|گروه-بهمن|فولکس-واگن|سانگ-یانگ|ریگان-کوپا)-?/u, '')
        .replace(/-/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (legacySuffix) {
        const escaped = legacySuffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        resolvedModel = await this.carModelEntity.findOne({ title: { $regex: escaped, $options: 'i' }, isActive: { $ne: false } })
          .populate({ path: 'car', select: 'name slug image productType brand' })
          .populate({ path: 'brand', select: 'name slug productType' }).lean().exec() as any;
      }
    }
    if (!resolvedModel) {
      throw new NotFoundException(`مدل خودرو با اسلاگ "${decoded}" یافت نشد`);
    }

    const modelDocResolved: any = resolvedModel;
    const planDoc: any = await this.installmentPlanModel
      .findOne({ carModel: modelDocResolved._id })
      .lean()
      .exec();

    const brandObj =
      typeof modelDocResolved.brand === 'object' && modelDocResolved.brand !== null
        ? modelDocResolved.brand
        : null;
    const carObj =
      typeof modelDocResolved.car === 'object' && modelDocResolved.car !== null
        ? modelDocResolved.car
        : null;

    const brandName = String(brandObj?.name || '').trim();
    const rawTitle = String(modelDocResolved.title || '').trim();
    const rawCarName = String(carObj?.name || '').trim();
    const resolvedTitle =
      rawTitle && rawTitle.toLowerCase() !== brandName.toLowerCase()
        ? rawTitle
        : rawCarName || rawTitle || 'خودرو';

    return {
      ok: true,
      item: {
        _id: modelDocResolved._id,
        externalCode: modelDocResolved.externalCode || null,
        title: resolvedTitle,
        carName: resolvedTitle,
        brandName,
        brandSlug: brandObj?.slug || '',
        carSlug: carObj?.slug || '',
        image: carObj?.image || modelDocResolved.image || null,
        slug: modelDocResolved.slug,
        year: modelDocResolved.year,
        price: Number(modelDocResolved.price || 0),
        isActive: Boolean(modelDocResolved.isActive),
        isAvailable: Boolean(modelDocResolved.isAvailable),
        productType:
          modelDocResolved.productType ||
          carObj?.productType ||
          brandObj?.productType ||
          'domestic',
        installmentPlan: planDoc || null,
      },
    };
  }
}