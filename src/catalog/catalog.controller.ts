import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import {
  CatalogService,
  PaginatedResult,
  ProductTypeListItem,
} from './catalog.service';

type ProductOrigin = 'domestic' | 'imported';

function normalizeOriginParam(raw?: string): ProductOrigin | undefined {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return undefined;
  }
  const clean = String(raw).trim().toLowerCase();
  if (clean === 'domestic' || clean === 'imported') {
    return clean;
  }
  throw new BadRequestException(
    'مقدار productType فقط می‌تواند domestic یا imported باشد',
  );
}

function parsePositiveInt(raw?: string): number | undefined {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return undefined;
  }
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    return undefined;
  }
  return n;
}

@ApiTags('Catalog (عمومی)')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('search')
  @ApiOperation({ summary: 'جستجوی خودرو بر اساس نام، شناسه یا اسلاگ' })
  @ApiQuery({ name: 'q', required: true, type: String })
  search(@Query('q') q: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.catalogService.searchModels(q, parsePositiveInt(page), parsePositiveInt(limit));
  }

  @Get('product-types')
  @ApiOperation({
    summary: 'دریافت دسته‌بندی نوع محصولات (داخلی / وارداتی)',
    description: 'لیست انواع خودرو/محصول به صورت صفحه‌بندی‌شده را برمی‌گرداند.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'شماره صفحه (پیش‌فرض: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'تعداد آیتم در هر صفحه',
  })
  @ApiOkResponse({ description: 'لیست انواع محصولات با موفقیت دریافت شد.' })
  @ApiBadRequestResponse({ description: 'پارامترهای ورودی نامعتبر هستند.' })
  getProductTypes(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<PaginatedResult<ProductTypeListItem>> {
    return this.catalogService.getProductTypes({
      page: parsePositiveInt(page),
      limit: parsePositiveInt(limit),
    });
  }

  @Get('brands')
  @ApiOperation({
    summary: 'دریافت لیست برندها',
    description:
      'لیست برندهای فعال را برمی‌گرداند؛ در صورت ارسال productType فیلتر اعمال می‌شود.',
  })
  @ApiQuery({
    name: 'productType',
    required: false,
    enum: ['domestic', 'imported'],
    description: 'نوع محصول: domestic (داخلی) یا imported (وارداتی)',
  })
  @ApiOkResponse({ description: 'لیست برندها با موفقیت دریافت شد.' })
  @ApiBadRequestResponse({
    description: 'مقدار productType فقط می‌تواند domestic یا imported باشد.',
  })
  getBrands(@Query('productType') productType?: string) {
    return this.catalogService.getBrands({
      productType: normalizeOriginParam(productType),
    });
  }

  @Get('showcase')
  @ApiOperation({
    summary: 'دریافت ویترین خودروها و طرح اقساط',
    description:
      'خودروها و مدل‌های همراه با شرایط اقساط را بر اساس نوع محصول، شناسه یا اسلاگ برند و صفحه‌بندی برمی‌گرداند.',
  })
  @ApiQuery({
    name: 'productType',
    required: false,
    enum: ['domestic', 'imported'],
    description: 'فیلتر بر اساس داخلی یا وارداتی',
  })
  @ApiQuery({
    name: 'brandId',
    required: false,
    type: String,
    description: 'شناسه یکتای برند در دیتابیس',
  })
  @ApiQuery({
    name: 'brandSlug',
    required: false,
    type: String,
    example: 'فروش-اقساط-نیسان',
    description: 'اسلاگ برند',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'شماره صفحه',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 20,
    description: 'تعداد آیتم در هر صفحه',
  })
  @ApiOkResponse({ description: 'اطلاعات ویترین با موفقیت دریافت شد.' })
  @ApiBadRequestResponse({ description: 'پارامترهای کوئری نامعتبر هستند.' })
  getShowcase(
    @Query('productType') productType?: string,
    @Query('brandId') brandId?: string,
    @Query('brandSlug') brandSlug?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.catalogService.getBrandProductsWithInstallments({
      productType: normalizeOriginParam(productType),
      brandId: brandId?.trim() || undefined,
      brandSlug: brandSlug?.trim() || undefined,
      page: parsePositiveInt(page),
      limit: parsePositiveInt(limit),
    });
  }

  @Get('brands/:slug/products')
  @ApiOperation({
    summary: 'دریافت محصولات یک برند با اسلاگ',
    description: 'لیست خودروها و طرح اقساط مربوط به یک برند مشخص را برمی‌گرداند.',
  })
  @ApiParam({
    name: 'slug',
    type: String,
    example: 'فروش-اقساط-نیسان',
    description: 'اسلاگ برند',
  })
  @ApiQuery({
    name: 'productType',
    required: false,
    enum: ['domestic', 'imported'],
    description: 'فیلتر بر اساس داخلی یا وارداتی',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 20,
  })
  @ApiOkResponse({ description: 'محصولات برند با موفقیت دریافت شد.' })
  @ApiNotFoundResponse({ description: 'برند مورد نظر یافت نشد.' })
  getBrandProductsBySlug(
    @Param('slug') slug: string,
    @Query('productType') productType?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.catalogService.getBrandProductsWithInstallments({
      brandSlug: decodeURIComponent(slug).trim(),
      productType: normalizeOriginParam(productType),
      page: parsePositiveInt(page),
      limit: parsePositiveInt(limit),
    });
  }

  @Get('models/:slug')
  @ApiOperation({
    summary: 'دریافت جزئیات یک مدل خودرو با اسلاگ',
    description:
      'مشخصات کامل، قیمت نقدی و جدول اقساط یک مدل خودرو را بر اساس slug برمی‌گرداند.',
  })
  @ApiParam({
    name: 'slug',
    type: String,
    example: 'فروش-اقساطی-نیسان-ترا',
    description: 'اسلاگ یکتای مدل خودرو',
  })
  @ApiOkResponse({ description: 'جزئیات مدل خودرو با موفقیت دریافت شد.' })
  @ApiNotFoundResponse({ description: 'مدل خودرو با این اسلاگ یافت نشد.' })
  getModelBySlug(@Param('slug') slug: string) {
    return this.catalogService.getModelBySlug(decodeURIComponent(slug).trim());
  }
}