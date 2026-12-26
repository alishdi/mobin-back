import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import {
  ApiKeyDocument,
  generateApiKeyPair,
} from '@/catalog/schemas/api-key.schema';
import {
  ProductType,
  ProductTypeDocument,
} from '@/catalog/schemas/product-type.schema';
import { Brand, BrandDocument } from '@/catalog/schemas/brand.schema';
import { Car, CarDocument } from '@/catalog/schemas/car.schema';
import { CarModel, CarModelDocument } from '@/catalog/schemas/car-model.schema';
import {
  InstallmentPlan,
  InstallmentPlanDocument,
} from '@/catalog/schemas/installment-plan.schema';
import { CreateApiKeyDto, ToggleApiKeyDto } from './dto/api-key.dto';
import {
  BulkCatalogSyncDto,
  UpdateModelDetailsDto,
  UpdateModelPriceDto,
  UpdateModelStatusDto,
  UpsertInstallmentPlanDto,
} from './dto/catalog-update.dto';


function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toSlug(input: string, fallbackPrefix: string): string {
  const cleaned = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/\u200c/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (cleaned) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function normalizeProductType(
  raw?: string,
  fallback: 'domestic' | 'imported' = 'domestic',
): 'domestic' | 'imported' {
  const val = String(raw || '')
    .trim()
    .toLowerCase();
  if (val === 'imported' || val === 'وارداتی' || val === 'خارجی') {
    return 'imported';
  }
  if (val === 'domestic' || val === 'داخلی') {
    return 'domestic';
  }
  return fallback;
}

function resolveVehicleDisplayTitle(
  modelTitle?: string,
  carName?: string,
  brandName?: string,
  slug?: string,
): string {
  const cleanTitle = String(modelTitle || '').trim();
  const cleanCar = String(carName || '').trim();
  const cleanBrand = String(brandName || '').trim().toLowerCase();

  if (cleanTitle && cleanTitle.toLowerCase() !== cleanBrand) {
    return cleanTitle;
  }
  if (cleanCar && cleanCar.toLowerCase() !== cleanBrand) {
    return cleanCar;
  }
  if (cleanTitle) return cleanTitle;
  if (cleanCar) return cleanCar;

  const fromSlug = String(slug || '')
    .replace(/^(فروش-اقساطی-|فروش-اقساط-|اقساط-)/iu, '')
    .replace(/-/g, ' ')
    .trim();

  return fromSlug || 'خودرو';
}

@Injectable()
export class ExternalCatalogService {
  constructor(
    @InjectModel('ApiKey')
    private readonly apiKeyModel: Model<ApiKeyDocument>,
    @InjectModel(ProductType.name)
    private readonly productTypeModel: Model<ProductTypeDocument>,
    @InjectModel(Brand.name)
    private readonly brandModel: Model<BrandDocument>,
    @InjectModel(Car.name)
    private readonly carModel: Model<CarDocument>,
    @InjectModel(CarModel.name)
    private readonly carModelEntity: Model<CarModelDocument>,
    @InjectModel(InstallmentPlan.name)
    private readonly installmentPlanModel: Model<InstallmentPlanDocument>,
    @InjectModel('PriceHistory')
    private readonly priceHistoryModel: Model<any>,
  ) {}

  private async ensureUniqueSlug(
    model: Model<any>,
    desiredSlug: string,
    excludeId?: Types.ObjectId,
  ): Promise<string> {
    let candidate = desiredSlug;
    let counter = 1;

    while (true) {
      const query: Record<string, any> = { slug: candidate };
      if (excludeId) {
        query._id = { $ne: excludeId };
      }
      const exists = await model.exists(query).exec();
      if (!exists) return candidate;
      counter += 1;
      candidate = `${desiredSlug}-${counter}`;
    }
  }

  // ==================== مدیریت API KEY برای پنل ادمین ====================

  async createApiKey(dto: CreateApiKeyDto) {
    const { plainKey, keyPrefix, keyHash } = generateApiKeyPair();

    const doc = await this.apiKeyModel.create({
      name: dto.name.trim(),
      keyPrefix,
      keyHash,
      scopes: dto.scopes?.length ? [...new Set(dto.scopes)] : ['catalog:read', 'catalog:write', 'pricing:read', 'pricing:write'],
      isActive: true,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
    });

    return {
      ok: true,
      message:
        'کلید API ساخته شد. این کلید را همین حالا کپی کنید؛ دیگر نمایش داده نمی‌شود.',
      apiKey: plainKey,
      keyInfo: {
        _id: doc._id,
        name: doc.name,
        keyPrefix: doc.keyPrefix,
        scopes: doc.scopes,
        isActive: doc.isActive,
        expiresAt: doc.expiresAt,
        createdAt: doc.createdAt,
      },
    };
  }

  async listApiKeys() {
    const keys = await this.apiKeyModel
      .find({}, { keyHash: 0 })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return {
      ok: true,
      total: keys.length,
      items: keys,
    };
  }

  async toggleApiKey(id: string, dto: ToggleApiKeyDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('شناسه کلید نامعتبر است');
    }

    const updated = await this.apiKeyModel
      .findByIdAndUpdate(
        id,
        { $set: { isActive: dto.isActive } },
        { new: true, projection: { keyHash: 0 } },
      )
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('کلید API یافت نشد');
    }

    return { ok: true, item: updated };
  }

  async deleteApiKey(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('شناسه کلید نامعتبر است');
    }

    const deleted = await this.apiKeyModel.findByIdAndDelete(id).lean().exec();
    if (!deleted) {
      throw new NotFoundException('کلید API یافت نشد');
    }

    return { ok: true, deletedId: id };
  }

  // ==================== یافتن CarModel با شناسه اختصاصی ====================

  private async findModelByIdentifier(
    identifier: string,
  ): Promise<CarModelDocument> {
    const clean = decodeURIComponent(String(identifier || '')).trim();
    if (!clean) {
      throw new BadRequestException('شناسه محصول ارسال نشده است');
    }

    if (Types.ObjectId.isValid(clean)) {
      const byId = await this.carModelEntity.findById(clean).exec();
      if (byId) return byId;
    }

    const doc = await this.carModelEntity
      .findOne({
        $or: [{ externalCode: clean }, { slug: clean }],
      })
      .exec();

    if (!doc) {
      throw new NotFoundException(`محصول/مدل با شناسه "${clean}" یافت نشد`);
    }

    return doc;
  }

  async getModelPrice(identifier: string) {
    const model = await this.findModelByIdentifier(identifier);
    return {
      ok: true,
      identifier: model.externalCode || model.slug,
      price: Number(model.price || 0),
      currency: 'TOMAN',
      updatedAt: (model as any).updatedAt || null,
    };
  }

  async updateModelPrice(identifier: string, price: number, actor: string, channel: 'external-api' | 'admin-panel' | 'external-bulk-sync' = 'external-api') {
    const model = await this.findModelByIdentifier(identifier);
    const amount = Number(price);
    if (!Number.isFinite(amount) || amount < 0) {
      throw new BadRequestException('قیمت باید عدد معتبر و غیرمنفی باشد');
    }

    const previousPrice = Number(model.price || 0);
    if (previousPrice !== amount) {
      model.price = amount;
      await model.save();
      await this.priceHistoryModel.create({
        carModel: model._id,
        identifier: model.externalCode || model.slug,
        previousPrice,
        newPrice: amount,
        source: channel,
        changedBy: actor || 'system',
        changedAt: new Date(),
      });
    }

    return {
      ok: true,
      model: {
        _id: model._id,
        externalCode: model.externalCode || null,
        title: model.title,
        slug: model.slug,
        price: Number(model.price || 0),
        currency: 'TOMAN',
        updatedAt: (model as any).updatedAt || null,
      },
    };
  }

  async listPriceHistory(identifier: string, page = 1, limit = 30) {
    const modelDoc = await this.findModelByIdentifier(identifier);
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 30));
    const historyFilter: any = { carModel: modelDoc._id };
    const [items, total] = await Promise.all([
      this.priceHistoryModel.find(historyFilter).sort({ changedAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean().exec(),
      this.priceHistoryModel.countDocuments(historyFilter),
    ]);
    return { items, page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) };
  }

  async upsertCategory(dto: { code: 'domestic' | 'imported'; title: string; slug?: string; description?: string }) {
    const title = String(dto.title || '').trim();
    if (!title) throw new BadRequestException('عنوان دسته‌بندی الزامی است');
    const slug = dto.slug?.trim() || toSlug(title, `category-${dto.code}`);
    const item = await this.productTypeModel.findOneAndUpdate(
      { code: dto.code },
      { $set: { code: dto.code, title, slug, description: dto.description || '', isActive: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean().exec();
    return { ok: true, item: { code: item.code, title: item.title, slug: item.slug, description: item.description || '' } };
  }

  async listCategories() {
    const items = await this.productTypeModel.find({ isActive: true }).sort({ order: 1, title: 1 }).lean().exec();
    return { ok: true, total: items.length, items: items.map((x: any) => ({ code: x.code, title: x.title, slug: x.slug, description: x.description || '' })) };
  }

  async upsertBrand(dto: { name: string; productType: 'domestic' | 'imported'; slug?: string }) {
    const name = String(dto.name || '').trim();
    if (!name) throw new BadRequestException('نام برند الزامی است');
    const productType = normalizeProductType(dto.productType);
    const category = await this.productTypeModel.findOne({ code: productType }).exec();
    if (!category) throw new BadRequestException('دسته‌بندی انتخاب‌شده در سیستم تعریف نشده است');

    let brand = await this.brandModel.findOne({ name, productType }).exec();
    if (!brand) {
      const slug = await this.ensureUniqueSlug(this.brandModel, dto.slug?.trim() || toSlug(name, 'brand'));
      brand = await this.brandModel.create({ name, slug, productType, cars: [], isActive: true });
    } else if (!brand.isActive) {
      brand.isActive = true;
      await brand.save();
    }
    await this.productTypeModel.updateOne({ _id: category._id }, { $addToSet: { brands: brand._id } }).exec();
    return { ok: true, item: { _id: brand._id, name: brand.name, slug: brand.slug, productType } };
  }

  async createCar(dto: { name: string; brandName: string; productType: 'domestic' | 'imported'; slug?: string }) {
    const name = String(dto.name || '').trim();
    const brandName = String(dto.brandName || '').trim();
    if (!name || !brandName) throw new BadRequestException('نام خودرو و برند الزامی است');
    const productType = normalizeProductType(dto.productType);
    const brandResult = await this.upsertBrand({ name: brandName, productType });
    const brandId = brandResult.item._id;
    let car = await this.carModel.findOne({ name, brand: brandId }).exec();
    if (!car) {
      const slug = await this.ensureUniqueSlug(this.carModel, dto.slug?.trim() || toSlug(`${brandName}-${name}`, 'car'));
      car = await this.carModel.create({ name, slug, brand: brandId, productType, models: [], isActive: true });
      await this.brandModel.updateOne({ _id: brandId }, { $addToSet: { cars: car._id } }).exec();
    }
    return { ok: true, item: { _id: car._id, name: car.name, slug: car.slug, brand: brandId, productType } };
  }

  async getAdminPricingModels(search?: string) {
    return this.listModelsForSelection(search);
  }

  async listBrands(search?: string) {
    const filter: any = { isActive: true };
    if (search?.trim()) filter.name = new RegExp(escapeRegex(search.trim()), 'i');
    const items = await this.brandModel.find(filter).select('name slug productType logo').sort({ name: 1 }).lean().exec();
    return { ok: true, total: items.length, items };
  }

  async listCars(search?: string) {
    const filter: any = { isActive: true };
    if (search?.trim()) filter.name = new RegExp(escapeRegex(search.trim()), 'i');
    const items = await this.carModel.find(filter).populate({ path: 'brand', select: 'name slug' }).select('name slug productType brand image').sort({ name: 1 }).lean().exec();
    return { ok: true, total: items.length, items };
  }

  async createModel(dto: UpdateModelDetailsDto & { year: number; externalCode?: string }) {
    const productType = normalizeProductType(dto.productType);
    const brandName = String(dto.brandName || '').trim();
    const carName = String(dto.carName || dto.title || '').trim();
    const title = String(dto.title || carName).trim();
    if (!brandName || !carName || !title) throw new BadRequestException('brandName، carName و title الزامی هستند');
    const category = await this.productTypeModel.findOne({ code: productType }).exec();
    if (!category) throw new BadRequestException('دسته‌بندی داخلی/وارداتی در سیستم تعریف نشده است');
    let brand = await this.brandModel.findOne({ name: brandName, productType }).exec();
    if (!brand) {
      brand = await this.brandModel.create({ name: brandName, slug: await this.ensureUniqueSlug(this.brandModel, toSlug(brandName, 'brand')), productType, cars: [], isActive: true });
      await this.productTypeModel.updateOne({ _id: category._id }, { $addToSet: { brands: brand._id } }).exec();
    }
    let car = await this.carModel.findOne({ name: carName, brand: brand._id }).exec();
    if (!car) {
      car = await this.carModel.create({ brand: brand._id, productType, name: carName, slug: await this.ensureUniqueSlug(this.carModel, toSlug(`${brandName}-${carName}`, 'car')), models: [], isActive: true });
      await this.brandModel.updateOne({ _id: brand._id }, { $addToSet: { cars: car._id } }).exec();
    }
    const slug = await this.ensureUniqueSlug(this.carModelEntity, toSlug(title, 'model'));
    const model = await this.carModelEntity.create({ car: car._id, brand: brand._id, productType, externalCode: dto.externalCode?.trim() || undefined, title, slug, year: Number(dto.year) || new Date().getFullYear(), price: 0, isActive: true, isAvailable: true });
    await this.carModel.updateOne({ _id: car._id }, { $addToSet: { models: model._id } }).exec();
    return { ok: true, item: { identifier: model.externalCode || model.slug, id: model._id, title: model.title, slug: model.slug, productType, brandName: brand.name, carName: car.name, price: Number(model.price || 0), currency: 'TOMAN' } };
  }

  async getCatalogDashboardStats() {
    // The public catalog is built from active Brand -> active Car -> active CarModel.
    // Count the same hierarchy so the dashboard matches the number of listings users can see.
    const [totalCars, totalModels, activeBrands] = await Promise.all([
      this.carModel.countDocuments({}).exec(),
      this.carModelEntity.countDocuments({}).exec(),
      this.brandModel.find({ isActive: true }).select('_id').lean().exec(),
    ]);
    const activeBrandIds = activeBrands.map((brand: any) => brand._id);
    const activeCarDocs = activeBrandIds.length
      ? await this.carModel.find({
          isActive: true,
          brand: { $in: activeBrandIds },
        }).select('_id').lean().exec()
      : [];
    const activeCarIds = activeCarDocs.map((car: any) => car._id);
    const activeModelFilter = {
      isActive: true,
      car: { $in: activeCarIds },
      brand: { $in: activeBrandIds },
    };
    const [activeModels, activeAvailableModels] = activeCarIds.length
      ? await Promise.all([
          this.carModelEntity.countDocuments(activeModelFilter).exec(),
          this.carModelEntity.countDocuments({
            ...activeModelFilter,
            isAvailable: true,
          }).exec(),
        ])
      : [0, 0];

    return {
      ok: true,
      stats: {
        totalCars,
        activeCars: activeCarDocs.length,
        totalModels,
        activeModels,
        activeAvailableModels,
        activeBrands: activeBrandIds.length,
      },
    };
  }

  async listModelsForSelection(search?: string) {
    const filter: FilterQuery<CarModelDocument> = {};
    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: rx }, { slug: rx }, { externalCode: rx }];
    }

    const models = await this.carModelEntity
      .find(filter)
      .populate({ path: 'car', select: 'name slug productType brand' })
      .populate({ path: 'brand', select: 'name slug productType' })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    const modelIds = models.map((m) => m._id);
    const plans = modelIds.length
      ? await this.installmentPlanModel
          .find({ carModel: { $in: modelIds } })
          .lean()
          .exec()
      : [];

    const planByModelId = new Map<string, any>();
    for (const p of plans) {
      planByModelId.set(p.carModel.toString(), p);
    }

    return {
      ok: true,
      total: models.length,
      items: models.map((m: any) => {
        const brandObj =
          typeof m.brand === 'object' && m.brand !== null ? m.brand : null;
        const carObj =
          typeof m.car === 'object' && m.car !== null ? m.car : null;

        const brandName = String(brandObj?.name || '').trim();
        const rawCarName = String(carObj?.name || '').trim();
        const resolvedTitle = resolveVehicleDisplayTitle(
          m.title,
          rawCarName,
          brandName,
          m.slug,
        );

        return {
          _id: m._id,
          externalCode: m.externalCode || null,
          title: resolvedTitle,
          carName: resolvedTitle,
          slug: m.slug,
          year: m.year,
          price: Number(m.price || 0),
          currency: 'TOMAN',
          isActive: Boolean(m.isActive),
          isAvailable: Boolean(m.isAvailable),
          brandName,
          brandSlug: brandObj?.slug || '',
          productType:
            m.productType ||
            carObj?.productType ||
            brandObj?.productType ||
            'domestic',
          installmentPlan: planByModelId.get(m._id.toString()) || null,
        };
      }),
    };
  }

  async updateStatus(identifier: string, dto: UpdateModelStatusDto) {
    const modelDoc = await this.findModelByIdentifier(identifier);

    // Update only the requested status paths. Some older catalog records were
    // created before car/brand relations became mandatory. Calling document.save()
    // re-validates every required field and blocks an otherwise valid availability
    // change on those legacy records. A validated atomic update checks only the
    // fields being changed and preserves the rest of the document.
    const $set: Record<string, boolean> = {};
    if (typeof dto.isActive === 'boolean') {
      $set.isActive = dto.isActive;
    }
    if (typeof dto.isAvailable === 'boolean') {
      $set.isAvailable = dto.isAvailable;
    }

    if (Object.keys($set).length === 0) {
      throw new BadRequestException('حداقل یکی از فیلدهای isActive یا isAvailable باید ارسال شود');
    }

    const updated = await this.carModelEntity.findOneAndUpdate(
      { _id: modelDoc._id },
      { $set },
      {
        new: true,
        runValidators: true,
        context: 'query',
      },
    ).exec();

    if (!updated) {
      throw new NotFoundException(`محصول/مدل با شناسه "${identifier}" یافت نشد`);
    }

    return {
      ok: true,
      model: {
        _id: updated._id,
        externalCode: updated.externalCode || null,
        title: updated.title,
        slug: updated.slug,
        isActive: Boolean(updated.isActive),
        isAvailable: Boolean(updated.isAvailable),
        updatedAt: (updated as any).updatedAt || null,
      },
    };
  }

  async updatePrice(identifier: string, dto: UpdateModelPriceDto, actor = 'external-api') {
    return this.updateModelPrice(identifier, dto.price, actor, 'external-api');
  }


  async upsertExternalInstallmentPlan(identifier: string, dto: UpsertInstallmentPlanDto) {
    const modelDoc = await this.findModelByIdentifier(identifier);
    if (!Array.isArray(dto.tiers) || dto.tiers.length === 0) {
      throw new BadRequestException('حداقل یک دوره اقساط باید ارسال شود');
    }
    const seen = new Set<number>();
    for (const tier of dto.tiers) {
      const months = Number(tier.months);
      const monthly = Number(tier.monthlyInstallment);
      if (!Number.isInteger(months) || months < 1 || months > 120 || seen.has(months)) {
        throw new BadRequestException('دوره‌های اقساط باید یکتا و بین ۱ تا ۱۲۰ ماه باشند');
      }
      if (!Number.isFinite(monthly) || monthly < 0) {
        throw new BadRequestException('مبلغ قسط ماهانه معتبر نیست');
      }
      seen.add(months);
    }
    const payload = {
      carModel: modelDoc._id,
      firstDownPayment: Number(dto.firstDownPayment) || 0,
      guarantorStatus: String(dto.guarantorStatus || 'بدون ضامن').trim(),
      deliveryStatus: String(dto.deliveryStatus || 'تحویل یک‌ساعته').trim(),
      isActive: dto.isActive !== false,
      tiers: dto.tiers.map((tier) => ({
        months: Number(tier.months),
        monthlyInstallment: Number(tier.monthlyInstallment),
        secondDownPaymentAfter2Months: Number(tier.secondDownPaymentAfter2Months) || 0,
        secondDownPaymentAfter7Months: Number(tier.secondDownPaymentAfter7Months) || 0,
      })),
    };
    const item = await this.installmentPlanModel.findOneAndUpdate(
      { carModel: modelDoc._id },
      { $set: payload },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean().exec();
    return { ok: true, item };
  }

  async bulkSync(dto: BulkCatalogSyncDto, actor = 'external-bulk-sync') {
    const results: Array<{
      identifier: string;
      ok: boolean;
      error?: string;
    }> = [];

    for (const item of dto.items) {
      try {
        const modelDoc = await this.findModelByIdentifier(item.identifier);

        if (item.externalCode && item.externalCode.trim()) {
          modelDoc.externalCode = item.externalCode.trim();
        }
        if (typeof item.isActive === 'boolean') {
          modelDoc.isActive = item.isActive;
        }
        if (typeof item.isAvailable === 'boolean') {
          modelDoc.isAvailable = item.isAvailable;
        }
        if (typeof item.price === 'number') {
          const previousPrice = Number(modelDoc.price || 0);
          if (previousPrice !== item.price) {
            modelDoc.price = item.price;
            await this.priceHistoryModel.create({
              carModel: modelDoc._id,
              identifier: item.externalCode || modelDoc.externalCode || modelDoc.slug,
              previousPrice,
              newPrice: item.price,
              source: 'external-bulk-sync',
              changedBy: 'external-bulk-sync',
              changedAt: new Date(),
            });
          }
        }
        await modelDoc.save();



        results.push({ identifier: item.identifier, ok: true });
      } catch (err: any) {
        results.push({
          identifier: item.identifier,
          ok: false,
          error: err?.message || 'خطای نامشخص',
        });
      }
    }

    return {
      ok: true,
      total: dto.items.length,
      succeeded: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      results,
    };
  }

  async updateModelDetails(identifier: string, dto: UpdateModelDetailsDto) {
    const modelDoc = await this.findModelByIdentifier(identifier);

    const nextProductType = normalizeProductType(
      dto.productType,
      modelDoc.productType || 'domestic',
    );

    const existingCar = modelDoc.car
      ? await this.carModel.findById(modelDoc.car).exec()
      : null;

    const existingBrand = modelDoc.brand
      ? await this.brandModel.findById(modelDoc.brand).exec()
      : existingCar?.brand
        ? await this.brandModel.findById(existingCar.brand).exec()
        : null;

    const cleanBrandName =
      String(dto.brandName ?? existingBrand?.name ?? '').trim() || 'عمومی';

    const cleanModelTitle =
      String(dto.title ?? dto.carName ?? modelDoc.title ?? '').trim() ||
      modelDoc.title;

    const cleanCarName =
      String(dto.carName ?? existingCar?.name ?? cleanModelTitle).trim() ||
      cleanModelTitle;

    let brandDoc = existingBrand;
    if (!brandDoc || brandDoc.name.trim() !== cleanBrandName) {
      const foundBrand = await this.brandModel
        .findOne({ name: cleanBrandName })
        .exec();
      if (foundBrand) {
        brandDoc = foundBrand;
      } else {
        const brandSlug = await this.ensureUniqueSlug(
          this.brandModel,
          toSlug(cleanBrandName, 'brand'),
        );
        brandDoc = await this.brandModel.create({
          name: cleanBrandName,
          slug: brandSlug,
          productType: nextProductType,
          cars: [],
          isActive: true,
        });
      }
    }

    if (brandDoc.productType !== nextProductType) {
      brandDoc.productType = nextProductType;
      await brandDoc.save();
    }

    await this.productTypeModel
      .updateOne(
        { code: nextProductType },
        { $addToSet: { brands: brandDoc._id } },
      )
      .exec();

    let carDoc = existingCar;
    if (!carDoc) {
      const foundCar = await this.carModel
        .findOne({ name: cleanCarName, brand: brandDoc._id })
        .exec();
      if (foundCar) {
        carDoc = foundCar;
      } else {
        const carSlug = await this.ensureUniqueSlug(
          this.carModel,
          toSlug(`${cleanBrandName}-${cleanCarName}`, 'car'),
        );
        carDoc = await this.carModel.create({
          brand: brandDoc._id,
          productType: nextProductType,
          name: cleanCarName,
          slug: carSlug,
          models: [],
          isActive: true,
        });
      }
    } else {
      carDoc.name = cleanCarName;
      carDoc.brand = brandDoc._id;
      carDoc.productType = nextProductType;
      await carDoc.save();
    }

    await this.brandModel
      .updateOne({ _id: brandDoc._id }, { $addToSet: { cars: carDoc._id } })
      .exec();

    modelDoc.brand = brandDoc._id;
    modelDoc.car = carDoc._id;
    modelDoc.productType = nextProductType;
    modelDoc.title = cleanModelTitle;
    if (typeof dto.year === 'number' && dto.year > 1900) {
      modelDoc.year = dto.year;
    }

    await modelDoc.save();

    await this.carModel
      .updateOne({ _id: carDoc._id }, { $addToSet: { models: modelDoc._id } })
      .exec();

    return {
      ok: true,
      model: {
        _id: modelDoc._id,
        externalCode: modelDoc.externalCode || null,
        title: modelDoc.title,
        carName: modelDoc.title,
        brandName: brandDoc.name,
        slug: modelDoc.slug,
        productType: modelDoc.productType,
        year: modelDoc.year,
      },
    };
  }
}