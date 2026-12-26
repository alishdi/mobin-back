import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import {
  ProductType,
  ProductTypeDocument,
} from '@/catalog/schemas/product-type.schema'
import { Brand, BrandDocument } from '@/catalog/schemas/brand.schema';
import { Car, CarDocument } from '@/catalog/schemas/car.schema';
import { CarModel, CarModelDocument } from '@/catalog/schemas/car-model.schema';
import {
  InstallmentPlan,
  InstallmentPlanDocument,
} from '@/catalog/schemas/installment-plan.schema';
import {
  AdminCatalogQueryDto,
  BulkAvailabilityDto,
  CreateAdminBrandDto,
  CreateAdminCarDto,
  CreateAdminCarModelDto,
  CreateAdminProductTypeDto,
  UpdateAdminBrandDto,
  UpdateAdminCarDto,
  UpdateAdminCarModelDto,
  UpdateAdminProductTypeDto,
  UpdateAvailabilityDto,
  UpsertAdminInstallmentPlanDto,
} from '@/admin/dto/admin-catalog.dto';

export interface AdminPaginatedList<T> {
  items: T[];
  pagination: {
    totalDocs: number;
    limit: number;
    page: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function slugifyValue(input: string, fallbackPrefix: string): string {
  const cleaned = String(input || '')
    .trim()
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (cleaned) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function normalizeExternalCode(code?: string): string | undefined {
  if (code === undefined || code === null) return undefined;
  const trimmed = String(code).trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function buildDateRangeFilter(
  fromDate?: string,
  toDate?: string,
): Record<string, Date> | undefined {
  const range: Record<string, Date> = {};

  if (fromDate) {
    const parsedFrom = new Date(fromDate);
    if (Number.isNaN(parsedFrom.getTime())) {
      throw new BadRequestException('تاریخ شروع (fromDate) نامعتبر است');
    }
    range.$gte = parsedFrom;
  }

  if (toDate) {
    const parsedTo = new Date(toDate);
    if (Number.isNaN(parsedTo.getTime())) {
      throw new BadRequestException('تاریخ پایان (toDate) نامعتبر است');
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(toDate.trim())) {
      parsedTo.setHours(23, 59, 59, 999);
    }
    range.$lte = parsedTo;
  }

  if (range.$gte && range.$lte && range.$gte > range.$lte) {
    throw new BadRequestException(
      'تاریخ شروع نمی‌تواند بزرگ‌تر از تاریخ پایان باشد',
    );
  }

  return Object.keys(range).length > 0 ? range : undefined;
}

function buildSortOption(
  sortBy?: string,
  sortOrder?: 'asc' | 'desc' | '1' | '-1',
  allowedFields: string[] = [
    'createdAt',
    'updatedAt',
    'price',
    'year',
    'order',
  ],
  defaultField = 'createdAt',
): Record<string, 1 | -1> {
  const direction: 1 | -1 =
    sortOrder === 'asc' || sortOrder === '1' ? 1 : -1;
  const field =
    sortBy && allowedFields.includes(sortBy) ? sortBy : defaultField;
  return { [field]: direction };
}

@Injectable()
export class AdminCatalogService {
  constructor(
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

  private ensureObjectId(id: string, label: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`شناسه ${label} نامعتبر است`);
    }
    return new Types.ObjectId(id);
  }

  private async ensureUniqueSlug(
    model: Model<any>,
    desiredSlug: string,
    excludeId?: Types.ObjectId,
  ): Promise<string> {
    const base = desiredSlug;
    let candidate = base;
    let counter = 1;

    while (true) {
      const query: Record<string, any> = { slug: candidate };
      if (excludeId) {
        query._id = { $ne: excludeId };
      }
      const exists = await model.exists(query).exec();
      if (!exists) return candidate;
      counter += 1;
      candidate = `${base}-${counter}`;
    }
  }

  // ==================== 1. ProductType ====================

  async createProductType(
    dto: CreateAdminProductTypeDto,
  ): Promise<ProductTypeDocument> {
    const existingCode = await this.productTypeModel
      .exists({ code: dto.code })
      .exec();
    if (existingCode) {
      throw new ConflictException(
        `نوع محصول با کد "${dto.code}" قبلاً ثبت شده است`,
      );
    }

    const baseSlug = slugifyValue(
      dto.slug || dto.title,
      `product-type-${dto.code}`,
    );
    const slug = await this.ensureUniqueSlug(this.productTypeModel, baseSlug);

    return this.productTypeModel.create({
      title: dto.title.trim(),
      slug,
      code: dto.code,
      description: dto.description?.trim() ?? '',
      order: dto.order ?? 0,
      metaTitle: dto.metaTitle?.trim() ?? '',
      metaDescription: dto.metaDescription?.trim() ?? '',
      canonicalUrl: dto.canonicalUrl?.trim() ?? '',
      keywords: dto.keywords ?? [],
      brands: [],
      isActive: dto.isActive ?? true,
    });
  }

  async listProductTypes(
    query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const filter: FilterQuery<ProductTypeDocument> = {};

    if (query.productType) {
      filter.code = query.productType;
    }
    if (typeof query.isActive === 'boolean') {
      filter.isActive = query.isActive;
    }

    const createdAtRange = buildDateRangeFilter(query.fromDate, query.toDate);
    if (createdAtRange) {
      filter.createdAt = createdAtRange;
    }

    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [
        { title: rx },
        { slug: rx },
        { code: rx },
        { description: rx },
      ];
    }

    const sort = buildSortOption(
      query.sortBy,
      query.sortOrder,
      ['createdAt', 'updatedAt', 'order', 'title'],
      'order',
    );

    const [totalDocs, docs] = await Promise.all([
      this.productTypeModel.countDocuments(filter).exec(),
      this.productTypeModel
        .find(filter)
        .populate({ path: 'brands', select: 'name slug productType isActive' })
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalDocs / limit));

    return {
      items: docs as Record<string, any>[],
      pagination: {
        totalDocs,
        limit,
        page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getProductTypeById(id: string): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'نوع محصول');
    const doc = await this.productTypeModel
      .findById(objectId)
      .populate({ path: 'brands', select: 'name slug productType isActive' })
      .lean()
      .exec();
    if (!doc) {
      throw new NotFoundException('نوع محصول یافت نشد');
    }
    return doc as Record<string, any>;
  }

  async updateProductType(
    id: string,
    dto: UpdateAdminProductTypeDto,
  ): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'نوع محصول');
    const doc = await this.productTypeModel.findById(objectId).exec();
    if (!doc) {
      throw new NotFoundException('نوع محصول یافت نشد');
    }

    if (dto.code && dto.code !== doc.code) {
      const duplicate = await this.productTypeModel
        .exists({ code: dto.code, _id: { $ne: objectId } })
        .exec();
      if (duplicate) {
        throw new ConflictException(`کد "${dto.code}" تکراری است`);
      }
      doc.code = dto.code;
    }

    if (dto.title !== undefined) {
      doc.title = dto.title.trim();
    }
    if (dto.description !== undefined) {
      doc.description = dto.description.trim();
    }
    if (dto.metaTitle !== undefined) doc.metaTitle = dto.metaTitle.trim();
    if (dto.metaDescription !== undefined) doc.metaDescription = dto.metaDescription.trim();
    if (dto.canonicalUrl !== undefined) doc.canonicalUrl = dto.canonicalUrl.trim();
    if (dto.keywords !== undefined) doc.keywords = dto.keywords;
    if (dto.order !== undefined) {
      (doc as any).order = dto.order;
    }
    if (typeof dto.isActive === 'boolean') {
      doc.isActive = dto.isActive;
    }
    if (dto.slug !== undefined) {
      const baseSlug = slugifyValue(dto.slug, `product-type-${doc.code}`);
      doc.slug = await this.ensureUniqueSlug(
        this.productTypeModel,
        baseSlug,
        objectId,
      );
    }

    await doc.save();
    return doc.toObject();
  }

  async deleteProductType(
    id: string,
  ): Promise<{ deleted: true; _id: string }> {
    const objectId = this.ensureObjectId(id, 'نوع محصول');
    const deleted = await this.productTypeModel
      .findByIdAndDelete(objectId)
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException('نوع محصول یافت نشد');
    }

    await this.brandModel
      .updateMany(
        { productTypeRef: objectId },
        { $unset: { productTypeRef: 1 } },
      )
      .exec();

    return { deleted: true, _id: id };
  }

  // ==================== 2. Brand ====================

  async createBrand(dto: CreateAdminBrandDto): Promise<BrandDocument> {
    let productTypeRef: Types.ObjectId | undefined;
    if (dto.productTypeRef) {
      productTypeRef = this.ensureObjectId(dto.productTypeRef, 'نوع محصول');
    } else {
      const ptDoc = await this.productTypeModel
        .findOne({ code: dto.productType })
        .select('_id')
        .lean()
        .exec();
      if (ptDoc?._id) {
        productTypeRef = ptDoc._id as Types.ObjectId;
      }
    }

    const baseSlug = slugifyValue(dto.slug || `برند-${dto.name}`, 'brand');
    const slug = await this.ensureUniqueSlug(this.brandModel, baseSlug);

    const created = await this.brandModel.create({
      name: dto.name.trim(),
      slug,
      productType: dto.productType,
      productTypeRef,
      cars: [],
      logo: dto.logo?.trim() ?? '',
      metaTitle: dto.metaTitle?.trim() ?? '',
      metaDescription: dto.metaDescription?.trim() ?? '',
      canonicalUrl: dto.canonicalUrl?.trim() ?? '',
      keywords: dto.keywords ?? [],
      isActive: dto.isActive ?? true,
    });

    await this.productTypeModel
      .updateOne(
        { code: dto.productType },
        { $addToSet: { brands: created._id } },
      )
      .exec();

    return created;
  }

  async listBrands(
    query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const filter: FilterQuery<BrandDocument> = {};

    if (query.productType) {
      filter.productType = query.productType;
    }
    if (typeof query.isActive === 'boolean') {
      filter.isActive = query.isActive;
    }

    const createdAtRange = buildDateRangeFilter(query.fromDate, query.toDate);
    if (createdAtRange) {
      filter.createdAt = createdAtRange;
    }

    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ name: rx }, { slug: rx }, { productType: rx }];
    }

    const sort = buildSortOption(
      query.sortBy,
      query.sortOrder,
      ['createdAt', 'updatedAt', 'name'],
      'createdAt',
    );

    const [totalDocs, docs] = await Promise.all([
      this.brandModel.countDocuments(filter).exec(),
      this.brandModel
        .find(filter)
        .populate({ path: 'productTypeRef', select: 'title code slug' })
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalDocs / limit));

    return {
      items: docs as Record<string, any>[],
      pagination: {
        totalDocs,
        limit,
        page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getBrandById(id: string): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'برند');
    const doc = await this.brandModel
      .findById(objectId)
      .populate({ path: 'productTypeRef', select: 'title code slug' })
      .lean()
      .exec();
    if (!doc) {
      throw new NotFoundException('برند یافت نشد');
    }
    return doc as Record<string, any>;
  }

  async updateBrand(
    id: string,
    dto: UpdateAdminBrandDto,
  ): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'برند');
    const doc = await this.brandModel.findById(objectId).exec();
    if (!doc) {
      throw new NotFoundException('برند یافت نشد');
    }

    const prevProductType = doc.productType;

    if (dto.name !== undefined) {
      doc.name = dto.name.trim();
    }
    if (dto.productType !== undefined) {
      doc.productType = dto.productType;
    }
    if (dto.productTypeRef !== undefined) {
      doc.productTypeRef = this.ensureObjectId(
        dto.productTypeRef,
        'نوع محصول',
      );
    }
    if (dto.logo !== undefined) {
      doc.logo = dto.logo.trim();
    }
    if (dto.metaTitle !== undefined) doc.metaTitle = dto.metaTitle.trim();
    if (dto.metaDescription !== undefined) doc.metaDescription = dto.metaDescription.trim();
    if (dto.canonicalUrl !== undefined) doc.canonicalUrl = dto.canonicalUrl.trim();
    if (dto.keywords !== undefined) doc.keywords = dto.keywords;
    if (typeof dto.isActive === 'boolean') {
      doc.isActive = dto.isActive;
    }
    if (dto.slug !== undefined) {
      const baseSlug = slugifyValue(dto.slug, 'brand');
      doc.slug = await this.ensureUniqueSlug(this.brandModel, baseSlug, objectId);
    }

    await doc.save();

    if (prevProductType !== doc.productType) {
      await this.productTypeModel
        .updateOne({ code: prevProductType }, { $pull: { brands: doc._id } })
        .exec();
      await this.productTypeModel
        .updateOne({ code: doc.productType }, { $addToSet: { brands: doc._id } })
        .exec();
    }

    return doc.toObject();
  }

  async deleteBrand(id: string): Promise<{ deleted: true; _id: string }> {
    const objectId = this.ensureObjectId(id, 'برند');
    const deleted = await this.brandModel
      .findByIdAndDelete(objectId)
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException('برند یافت نشد');
    }

    const carDocs = await this.carModel
      .find({ brand: objectId })
      .select('_id')
      .lean()
      .exec();
    const carIds = carDocs.map((c) => c._id);

    const modelDocs = carIds.length
      ? await this.carModelEntity
          .find({ $or: [{ brand: objectId }, { car: { $in: carIds } }] })
          .select('_id')
          .lean()
          .exec()
      : await this.carModelEntity
          .find({ brand: objectId })
          .select('_id')
          .lean()
          .exec();
    const modelIds = modelDocs.map((m) => m._id);

    if (modelIds.length > 0) {
      await this.installmentPlanModel
        .deleteMany({ carModel: { $in: modelIds } })
        .exec();
      await this.carModelEntity
        .deleteMany({ _id: { $in: modelIds } })
        .exec();
    }

    if (carIds.length > 0) {
      await this.carModel.deleteMany({ _id: { $in: carIds } }).exec();
    }

    await this.productTypeModel
      .updateMany({ code: deleted.productType }, { $pull: { brands: objectId } })
      .exec();

    return { deleted: true, _id: id };
  }

  // ==================== 3. Car ====================

  async createCar(dto: CreateAdminCarDto): Promise<CarDocument> {
    const brandId = this.ensureObjectId(dto.brand, 'برند');
    const brandDoc = await this.brandModel.findById(brandId).exec();
    if (!brandDoc) {
      throw new NotFoundException('برند انتخاب‌شده یافت نشد');
    }

    const resolvedType = dto.productType || brandDoc.productType;
    const baseSlug = slugifyValue(
      dto.slug || `${brandDoc.name}-${dto.name}`,
      'car',
    );
    const slug = await this.ensureUniqueSlug(this.carModel, baseSlug);

    const created = await this.carModel.create({
      brand: brandId,
      productType: resolvedType,
      name: dto.name.trim(),
      slug,
      models: [],
      image: dto.image?.trim() ?? '',
      isActive: dto.isActive ?? true,
    });

    await this.brandModel
      .updateOne({ _id: brandId }, { $addToSet: { cars: created._id } })
      .exec();

    return created;
  }

  async listCars(
    query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const filter: FilterQuery<CarDocument> = {};

    if (query.brandId) {
      filter.brand = this.ensureObjectId(query.brandId, 'برند');
    }
    if (query.productType) {
      filter.productType = query.productType;
    }
    if (typeof query.isActive === 'boolean') {
      filter.isActive = query.isActive;
    }

    const createdAtRange = buildDateRangeFilter(query.fromDate, query.toDate);
    if (createdAtRange) {
      filter.createdAt = createdAtRange;
    }

    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      const matchingBrands = await this.brandModel
        .find({ name: rx })
        .select('_id')
        .lean()
        .exec();
      const brandIds = matchingBrands.map((b) => b._id);

      filter.$or = [
        { name: rx },
        { slug: rx },
        ...(brandIds.length ? [{ brand: { $in: brandIds } }] : []),
      ];
    }

    const sort = buildSortOption(
      query.sortBy,
      query.sortOrder,
      ['createdAt', 'updatedAt', 'name'],
      'createdAt',
    );

    const [totalDocs, docs] = await Promise.all([
      this.carModel.countDocuments(filter).exec(),
      this.carModel
        .find(filter)
        .populate({ path: 'brand', select: 'name slug productType' })
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalDocs / limit));

    return {
      items: docs as Record<string, any>[],
      pagination: {
        totalDocs,
        limit,
        page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getCarById(id: string): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'خودرو');
    const doc = await this.carModel
      .findById(objectId)
      .populate({ path: 'brand', select: 'name slug productType' })
      .lean()
      .exec();
    if (!doc) {
      throw new NotFoundException('خودرو یافت نشد');
    }
    return doc as Record<string, any>;
  }

  async updateCar(
    id: string,
    dto: UpdateAdminCarDto,
  ): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'خودرو');
    const doc = await this.carModel.findById(objectId).exec();
    if (!doc) {
      throw new NotFoundException('خودرو یافت نشد');
    }

    const prevBrandId = doc.brand;

    if (dto.brand) {
      const nextBrandId = this.ensureObjectId(dto.brand, 'برند');
      const nextBrand = await this.brandModel.findById(nextBrandId).exec();
      if (!nextBrand) {
        throw new NotFoundException('برند جدید یافت نشد');
      }
      doc.brand = nextBrandId;
      if (!dto.productType) {
        doc.productType = nextBrand.productType;
      }
    }

    if (dto.productType !== undefined) {
      doc.productType = dto.productType;
    }
    if (dto.name !== undefined) {
      doc.name = dto.name.trim();
    }
    if (dto.image !== undefined) {
      doc.image = dto.image.trim();
    }
    if (typeof dto.isActive === 'boolean') {
      doc.isActive = dto.isActive;
    }
    if (dto.slug !== undefined) {
      const baseSlug = slugifyValue(dto.slug, 'car');
      doc.slug = await this.ensureUniqueSlug(this.carModel, baseSlug, objectId);
    }

    await doc.save();

    if (prevBrandId.toString() !== doc.brand.toString()) {
      await this.brandModel
        .updateOne({ _id: prevBrandId }, { $pull: { cars: doc._id } })
        .exec();
      await this.brandModel
        .updateOne({ _id: doc.brand }, { $addToSet: { cars: doc._id } })
        .exec();
    }

    return doc.toObject();
  }

  async deleteCar(id: string): Promise<{ deleted: true; _id: string }> {
    const objectId = this.ensureObjectId(id, 'خودرو');
    const deleted = await this.carModel
      .findByIdAndDelete(objectId)
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException('خودرو یافت نشد');
    }

    const modelDocs = await this.carModelEntity
      .find({ car: objectId })
      .select('_id')
      .lean()
      .exec();
    const modelIds = modelDocs.map((m) => m._id);

    if (modelIds.length > 0) {
      await this.installmentPlanModel
        .deleteMany({ carModel: { $in: modelIds } })
        .exec();
      await this.carModelEntity
        .deleteMany({ _id: { $in: modelIds } })
        .exec();
    }

    await this.brandModel
      .updateOne({ _id: deleted.brand }, { $pull: { cars: objectId } })
      .exec();

    return { deleted: true, _id: id };
  }

  // ==================== 4. CarModel ====================

  async createCarModel(
    dto: CreateAdminCarModelDto,
  ): Promise<CarModelDocument> {
    const carId = this.ensureObjectId(dto.car, 'خودرو');
    const carDoc = await this.carModel.findById(carId).exec();
    if (!carDoc) {
      throw new NotFoundException('خودروی انتخاب‌شده یافت نشد');
    }

    const resolvedBrandId = dto.brand
      ? this.ensureObjectId(dto.brand, 'برند')
      : carDoc.brand;
    const resolvedProductType = dto.productType || carDoc.productType;

    const normalizedCode = normalizeExternalCode(dto.externalCode);
    if (normalizedCode) {
      const duplicateCode = await this.carModelEntity
        .exists({ externalCode: normalizedCode })
        .exec();
      if (duplicateCode) {
        throw new ConflictException(
          `شناسه اختصاصی externalCode "${normalizedCode}" قبلاً ثبت شده است`,
        );
      }
    }

    const baseSlug = slugifyValue(
      dto.slug || `${carDoc.name}-${dto.title}`,
      'car-model',
    );
    const slug = await this.ensureUniqueSlug(this.carModelEntity, baseSlug);

    const payload: Record<string, any> = {
      car: carId,
      brand: resolvedBrandId,
      productType: resolvedProductType,
      title: dto.title.trim(),
      slug,
      year: Number(dto.year),
      price: Number(dto.price),
      mileageStatus: dto.mileageStatus?.trim() || 'صفر کیلومتر',
      options: dto.options ?? [],
      installmentPlan: null,
      metaTitle: dto.metaTitle?.trim() ?? '',
      metaDescription: dto.metaDescription?.trim() ?? '',
      canonicalUrl: dto.canonicalUrl?.trim() ?? '',
      keywords: dto.keywords ?? [],
      isAvailable: dto.isAvailable ?? true,
      isActive: dto.isActive ?? true,
    };

    if (normalizedCode) {
      payload.externalCode = normalizedCode;
    }

    const created = await this.carModelEntity.create(payload);

    await this.carModel
      .updateOne({ _id: carId }, { $addToSet: { models: created._id } })
      .exec();

    return created;
  }

  async listCarModels(
    query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const filter: FilterQuery<CarModelDocument> = {};

    if (query.carId) {
      filter.car = this.ensureObjectId(query.carId, 'خودرو');
    }
    if (query.brandId) {
      filter.brand = this.ensureObjectId(query.brandId, 'برند');
    }
    if (query.productType) {
      filter.productType = query.productType;
    }
    if (typeof query.isActive === 'boolean') {
      filter.isActive = query.isActive;
    }
    if (typeof query.isAvailable === 'boolean') {
      filter.isAvailable = query.isAvailable;
    }

    const createdAtRange = buildDateRangeFilter(query.fromDate, query.toDate);
    if (createdAtRange) {
      filter.createdAt = createdAtRange;
    }

    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');

      const [matchingBrands, matchingCars] = await Promise.all([
        this.brandModel.find({ name: rx }).select('_id').lean().exec(),
        this.carModel.find({ name: rx }).select('_id').lean().exec(),
      ]);

      const brandIds = matchingBrands.map((b) => b._id);
      const carIds = matchingCars.map((c) => c._id);

      filter.$or = [
        { title: rx },
        { slug: rx },
        { externalCode: rx },
        { mileageStatus: rx },
        ...(brandIds.length ? [{ brand: { $in: brandIds } }] : []),
        ...(carIds.length ? [{ car: { $in: carIds } }] : []),
      ];
    }

    const sort = buildSortOption(
      query.sortBy,
      query.sortOrder,
      ['createdAt', 'updatedAt', 'price', 'year', 'title'],
      'createdAt',
    );

    const [totalDocs, docs] = await Promise.all([
      this.carModelEntity.countDocuments(filter).exec(),
      this.carModelEntity
        .find(filter)
        .populate({ path: 'brand', select: 'name slug productType' })
        .populate({ path: 'car', select: 'name slug productType' })
        .populate({ path: 'installmentPlan' })
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalDocs / limit));

    return {
      items: docs as Record<string, any>[],
      pagination: {
        totalDocs,
        limit,
        page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getCarModelById(id: string): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'مدل خودرو');
    const doc = await this.carModelEntity
      .findById(objectId)
      .populate({ path: 'brand', select: 'name slug productType' })
      .populate({ path: 'car', select: 'name slug productType' })
      .populate({ path: 'installmentPlan' })
      .lean()
      .exec();
    if (!doc) {
      throw new NotFoundException('مدل خودرو یافت نشد');
    }
    return doc as Record<string, any>;
  }

  async updateCarModel(
    id: string,
    dto: UpdateAdminCarModelDto,
  ): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'مدل خودرو');
    const doc = await this.carModelEntity.findById(objectId).exec();
    if (!doc) {
      throw new NotFoundException('مدل خودرو یافت نشد');
    }

    const prevCarId = doc.car;
    let previousPriceForAudit: number | undefined;

    if (dto.car) {
      const nextCarId = this.ensureObjectId(dto.car, 'خودرو');
      const nextCar = await this.carModel.findById(nextCarId).exec();
      if (!nextCar) {
        throw new NotFoundException('خودروی جدید یافت نشد');
      }
      doc.car = nextCarId;
      if (!dto.brand) {
        doc.brand = nextCar.brand;
      }
      if (!dto.productType) {
        doc.productType = nextCar.productType;
      }
    }

    if (dto.brand) {
      doc.brand = this.ensureObjectId(dto.brand, 'برند');
    }
    if (dto.productType !== undefined) {
      doc.productType = dto.productType;
    }
    if (dto.title !== undefined) {
      doc.title = dto.title.trim();
    }
    if (dto.year !== undefined) {
      doc.year = Number(dto.year);
    }
    if (dto.price !== undefined) {
      const nextPrice = Number(dto.price);
      if (!Number.isFinite(nextPrice) || nextPrice < 0) throw new BadRequestException('قیمت باید عدد معتبر و غیرمنفی باشد');
      const previousPrice = Number(doc.price || 0);
      previousPriceForAudit = previousPrice;
      doc.price = nextPrice;
    }
    if (dto.mileageStatus !== undefined) {
      doc.mileageStatus = dto.mileageStatus.trim();
    }
    if (dto.options !== undefined) {
      doc.options = dto.options;
    }
    if (dto.metaTitle !== undefined) doc.metaTitle = dto.metaTitle.trim();
    if (dto.metaDescription !== undefined) doc.metaDescription = dto.metaDescription.trim();
    if (dto.canonicalUrl !== undefined) doc.canonicalUrl = dto.canonicalUrl.trim();
    if (dto.keywords !== undefined) doc.keywords = dto.keywords;
    if (typeof dto.isAvailable === 'boolean') {
      doc.isAvailable = dto.isAvailable;
    }
    if (typeof dto.isActive === 'boolean') {
      doc.isActive = dto.isActive;
    }
    if (dto.slug !== undefined) {
      const baseSlug = slugifyValue(dto.slug, 'car-model');
      doc.slug = await this.ensureUniqueSlug(
        this.carModelEntity,
        baseSlug,
        objectId,
      );
    }

    if ('externalCode' in dto) {
      const normalizedCode = normalizeExternalCode(dto.externalCode);
      if (normalizedCode) {
        const duplicateCode = await this.carModelEntity
          .exists({ externalCode: normalizedCode, _id: { $ne: objectId } })
          .exec();
        if (duplicateCode) {
          throw new ConflictException(
            `شناسه اختصاصی externalCode "${normalizedCode}" تکراری است`,
          );
        }
        doc.externalCode = normalizedCode;
      } else {
        doc.set('externalCode', undefined);
      }
    }

    await doc.save();
    if (previousPriceForAudit !== undefined && previousPriceForAudit !== Number(doc.price)) await this.priceHistoryModel.create({ carModel: doc._id, identifier: doc.externalCode || doc.slug, previousPrice: previousPriceForAudit, newPrice: Number(doc.price), source: 'mobin', changedAt: new Date() });

    if (prevCarId.toString() !== doc.car.toString()) {
      await this.carModel
        .updateOne({ _id: prevCarId }, { $pull: { models: doc._id } })
        .exec();
      await this.carModel
        .updateOne({ _id: doc.car }, { $addToSet: { models: doc._id } })
        .exec();
    }

    return doc.toObject();
  }

  async updateCarModelAvailability(
    id: string,
    dto: UpdateAvailabilityDto,
  ): Promise<Record<string, any>> {
    const objectId = this.ensureObjectId(id, 'مدل خودرو');
    const patch: Record<string, boolean> = {};
    if (typeof dto.isAvailable === 'boolean') {
      patch.isAvailable = dto.isAvailable;
    }
    if (typeof dto.isActive === 'boolean') {
      patch.isActive = dto.isActive;
    }
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException(
        'حداقل یکی از فیلدهای isAvailable یا isActive باید ارسال شود',
      );
    }

    const updated = await this.carModelEntity
      .findByIdAndUpdate(objectId, { $set: patch }, { new: true })
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('مدل خودرو یافت نشد');
    }

    return updated as Record<string, any>;
  }

  async bulkUpdateCarModelsAvailability(
    dto: BulkAvailabilityDto,
  ): Promise<{ matchedCount: number; modifiedCount: number }> {
    const patch: Record<string, boolean> = {};
    if (typeof dto.isAvailable === 'boolean') {
      patch.isAvailable = dto.isAvailable;
    }
    if (typeof dto.isActive === 'boolean') {
      patch.isActive = dto.isActive;
    }
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException(
        'حداقل یکی از فیلدهای isAvailable یا isActive باید ارسال شود',
      );
    }

    const objectIds = dto.ids.map((id) =>
      this.ensureObjectId(id, 'مدل خودرو'),
    );

    const res = await this.carModelEntity
      .updateMany({ _id: { $in: objectIds } }, { $set: patch })
      .exec();

    return {
      matchedCount: res.matchedCount ?? 0,
      modifiedCount: res.modifiedCount ?? 0,
    };
  }

  async deleteCarModel(id: string): Promise<{ deleted: true; _id: string }> {
    const objectId = this.ensureObjectId(id, 'مدل خودرو');
    const deleted = await this.carModelEntity
      .findByIdAndDelete(objectId)
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException('مدل خودرو یافت نشد');
    }

    await this.installmentPlanModel
      .deleteMany({ carModel: objectId })
      .exec();

    await this.carModel
      .updateOne({ _id: deleted.car }, { $pull: { models: objectId } })
      .exec();

    return { deleted: true, _id: id };
  }

  // ==================== 5. InstallmentPlan ====================

  async getInstallmentPlanByCarModel(
    carModelId: string,
  ): Promise<Record<string, any> | null> {
    const objectId = this.ensureObjectId(carModelId, 'مدل خودرو');
    const modelExists = await this.carModelEntity
      .exists({ _id: objectId })
      .exec();
    if (!modelExists) {
      throw new NotFoundException('مدل خودرو یافت نشد');
    }

    return this.installmentPlanModel
      .findOne({ carModel: objectId })
      .lean()
      .exec();
  }

  async upsertInstallmentPlan(
    dto: UpsertAdminInstallmentPlanDto,
  ): Promise<Record<string, any>> {
    const carModelId = this.ensureObjectId(dto.carModel, 'مدل خودرو');
    const modelDoc = await this.carModelEntity.findById(carModelId).exec();
    if (!modelDoc) {
      throw new NotFoundException('مدل خودرو مرتبط با پلن اقساط یافت نشد');
    }

    const default2m = Number(dto.secondDownPaymentAfter2Months ?? 0);
    const default7m = Number(dto.secondDownPaymentAfter7Months ?? 0);

    const normalizedTiers = (dto.tiers || []).map((t) => ({
      months: Number(t.months),
      monthlyInstallment: Number(t.monthlyInstallment),
      secondDownPaymentAfter2Months: Number(
        t.secondDownPaymentAfter2Months ?? default2m,
      ),
      secondDownPaymentAfter7Months: Number(
        t.secondDownPaymentAfter7Months ?? default7m,
      ),
    }));

    const savedPlan = await this.installmentPlanModel
      .findOneAndUpdate(
        { carModel: carModelId },
        {
          $set: {
            carModel: carModelId,
            firstDownPayment: Number(dto.firstDownPayment),
            guarantorStatus: dto.guarantorStatus?.trim() || 'بدون ضامن',
            deliveryStatus: dto.deliveryStatus?.trim() || 'تحویل یک‌ساعته',
            tiers: normalizedTiers,
            isActive: dto.isActive ?? true,
          },
        },
        { upsert: true, new: true, runValidators: true },
      )
      .lean()
      .exec();

    if (savedPlan?._id) {
      modelDoc.installmentPlan = savedPlan._id as Types.ObjectId;
      await modelDoc.save();
    }

    return savedPlan as Record<string, any>;
  }

  async deleteInstallmentPlanByCarModel(
    carModelId: string,
  ): Promise<{ deleted: boolean; carModel: string }> {
    const objectId = this.ensureObjectId(carModelId, 'مدل خودرو');
    const deleted = await this.installmentPlanModel
      .findOneAndDelete({ carModel: objectId })
      .lean()
      .exec();

    await this.carModelEntity
      .updateOne({ _id: objectId }, { $set: { installmentPlan: null } })
      .exec();

    return { deleted: Boolean(deleted), carModel: carModelId };
  }
}