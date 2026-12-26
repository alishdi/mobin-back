import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ClientApiService } from './client-api.service';

@ApiTags('Client API')
@Controller('client-api')
export class ClientApiController {
  constructor(private readonly clientApiService: ClientApiService) {}

  @Get('menus')
  @ApiOperation({ summary: 'دریافت منوها' })
  getMenus() {
    return this.clientApiService.getMenus();
  }

  @Get('showcase')
  @ApiOperation({ summary: 'دریافت ویترین برند و خودروها' })
  @ApiQuery({ name: 'productType', required: false, enum: ['domestic', 'imported'] })
  @ApiQuery({ name: 'brandId', required: false, type: String })
  @ApiQuery({ name: 'brandSlug', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  getShowcase(
    @Query('productType') productType?: string,
    @Query('brandId') brandId?: string,
    @Query('brandSlug') brandSlug?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const cleanOrigin = productType?.trim().toLowerCase();
    if (
      cleanOrigin &&
      cleanOrigin !== 'domestic' &&
      cleanOrigin !== 'imported'
    ) {
      throw new BadRequestException(
        'مقدار productType فقط می‌تواند domestic یا imported باشد',
      );
    }

    return this.clientApiService.getShowcase({
      productType: (cleanOrigin as 'domestic' | 'imported' | undefined) || undefined,
      brandId: brandId?.trim() || undefined,
      brandSlug: brandSlug?.trim() || undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get('brands/:slug/products')
  @ApiOperation({ summary: 'دریافت محصولات یک برند بر اساس slug' })
  @ApiQuery({ name: 'productType', required: false, enum: ['domestic', 'imported'] })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  getBrandProductsBySlug(
    @Param('slug') slug: string,
    @Query('productType') productType?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const cleanOrigin = productType?.trim().toLowerCase();
    if (
      cleanOrigin &&
      cleanOrigin !== 'domestic' &&
      cleanOrigin !== 'imported'
    ) {
      throw new BadRequestException(
        'مقدار productType فقط می‌تواند domestic یا imported باشد',
      );
    }

    return this.clientApiService.getShowcase({
      brandSlug: slug,
      productType: (cleanOrigin as 'domestic' | 'imported' | undefined) || undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get('brand-showcase')
  @ApiOperation({ summary: 'دریافت بخش برندها' })
  @ApiQuery({ name: 'productType', required: false, enum: ['domestic', 'imported'] })
  getBrandShowcase(@Query('productType') productType?: string) {
    const cleanOrigin = productType?.trim().toLowerCase();
    if (
      cleanOrigin &&
      cleanOrigin !== 'domestic' &&
      cleanOrigin !== 'imported'
    ) {
      throw new BadRequestException(
        'مقدار productType فقط می‌تواند domestic یا imported باشد',
      );
    }

    return this.clientApiService.getBrandShowcaseSection({
      productType: (cleanOrigin as 'domestic' | 'imported' | undefined) || undefined,
    });
  }

  @Get('installment-finder')
  @ApiOperation({
    summary: 'جستجو و فیلتر خودروها بر اساس حداکثر قسط ماهانه (صفحه‌بندی ۲۰ تایی)',
  })
  @ApiQuery({
    name: 'maxMonthlyInstallment',
    required: false,
    type: Number,
    example: 35000000,
    description: 'حداکثر توان قسط ماهانه به تومان',
  })
  @ApiQuery({
    name: 'months',
    required: false,
    type: Number,
    example: 36,
    description: 'مدت اقساط به ماه (مثلاً 12، 24، 36، 48، 60، 72)',
  })
  @ApiQuery({
    name: 'productType',
    required: false,
    enum: ['domestic', 'imported'],
    description: 'نوع خودرو: داخلی یا وارداتی',
  })
  @ApiQuery({
    name: 'brandSlug',
    required: false,
    type: String,
    description: 'اسلاگ برند (اختیاری)',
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
    example: 20,
    description: 'تعداد آیتم در هر صفحه (پیش‌فرض: 20)',
  })
  getInstallmentFinder(
    @Query('maxMonthlyInstallment') maxMonthlyInstallment?: string,
    @Query('months') months?: string,
    @Query('productType') productType?: string,
    @Query('brandSlug') brandSlug?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const cleanOrigin = productType?.trim().toLowerCase();
    if (
      cleanOrigin &&
      cleanOrigin !== 'domestic' &&
      cleanOrigin !== 'imported'
    ) {
      throw new BadRequestException(
        'مقدار productType فقط می‌تواند domestic یا imported باشد',
      );
    }

    const parsedMaxMonthly =
      maxMonthlyInstallment !== undefined &&
      String(maxMonthlyInstallment).trim() !== ''
        ? Number(maxMonthlyInstallment)
        : undefined;

    if (
      parsedMaxMonthly !== undefined &&
      (!Number.isFinite(parsedMaxMonthly) || parsedMaxMonthly <= 0)
    ) {
      throw new BadRequestException(
        'مقدار maxMonthlyInstallment باید یک عدد مثبت باشد',
      );
    }

    const parsedMonths =
      months && Number.isInteger(Number(months)) && Number(months) > 0
        ? Number(months)
        : undefined;

    const parsedPage =
      page && Number.isInteger(Number(page)) && Number(page) > 0
        ? Number(page)
        : 1;

    const parsedLimit =
      limit && Number.isInteger(Number(limit)) && Number(limit) > 0
        ? Math.min(Number(limit), 100)
        : 20;

    return this.clientApiService.getInstallmentFinder({
      maxMonthlyInstallment: parsedMaxMonthly,
      months: parsedMonths,
      productType:
        (cleanOrigin as 'domestic' | 'imported' | undefined) || undefined,
      brandSlug: brandSlug?.trim() || undefined,
      page: parsedPage,
      limit: parsedLimit,
    });
  }
}