import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ExternalCatalogService } from './external-catalog.service';
import { ExternalApiKeyGuard } from '@/client-api/guards/api-key.guard'; 
import { CreateApiKeyDto, ToggleApiKeyDto } from './dto/api-key.dto';
import {
  BulkCatalogSyncDto,
  UpdateModelDetailsDto,
  UpdateModelPriceDto,
  UpdateModelStatusDto,
  ExternalCategoryDto,
  CreateExternalBrandDto,
  CreateExternalCarDto,
  UpsertInstallmentPlanDto,
  CreateExternalModelDto,
} from './dto/catalog-update.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { Permission, UserRole } from '@/users/enums/role.enum';
import { Permissions } from '@/auth/decorators/permissions.decorator';

@ApiTags('Admin API Keys')
@ApiBearerAuth()
@Controller('admin/api-keys')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
export class AdminApiKeysController {
  constructor(private readonly service: ExternalCatalogService) {}

  @Post()
  @ApiOperation({ summary: 'ساخت کلید دسترسی جدید' })
  @Permissions(Permission.API_KEY_MANAGE)
  create(@Body() dto: CreateApiKeyDto) {
    return this.service.createApiKey(dto);
  }

  @Get()
  @ApiOperation({ summary: 'لیست کلیدهای API' })
  @Permissions(Permission.API_KEY_MANAGE)
  list() {
    return this.service.listApiKeys();
  }

  @Patch(':id/status')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.API_KEY_MANAGE)
  toggle(@Param('id') id: string, @Body() dto: ToggleApiKeyDto) {
    return this.service.toggleApiKey(id, dto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.API_KEY_MANAGE)
  remove(@Param('id') id: string) {
    return this.service.deleteApiKey(id);
  }
}

@ApiTags('External Catalog Sync')
@ApiSecurity('external-api-key')
@UseGuards(ExternalApiKeyGuard)
@Controller('external/catalog')
export class ExternalCatalogController {
  constructor(private readonly service: ExternalCatalogService) {}

  @Get('categories')
  @ApiOperation({ summary: 'دریافت دسته‌بندی‌های فعال (داخلی/وارداتی)' })
  listCategories() { return this.service.listCategories(); }

  @Post('categories')
  @ApiOperation({ summary: 'ایجاد یا به‌روزرسانی عنوان دسته‌بندی داخلی/وارداتی' })
  upsertCategory(@Body() dto: ExternalCategoryDto) { return this.service.upsertCategory(dto); }

  @Get('brands')
  @ApiQuery({ name: 'search', required: false, type: String })
  listBrands(@Query('search') search?: string) { return this.service.listBrands(search); }

  @Post('brands')
  @ApiOperation({ summary: 'ایجاد برند در دسته‌بندی داخلی یا وارداتی' })
  createBrand(@Body() dto: CreateExternalBrandDto) { return this.service.upsertBrand(dto); }

  @Get('cars')
  @ApiQuery({ name: 'search', required: false, type: String })
  listCars(@Query('search') search?: string) { return this.service.listCars(search); }

  @Post('cars')
  @ApiOperation({ summary: 'ایجاد خودرو و اتصال آن به برند' })
  createCar(@Body() dto: CreateExternalCarDto) { return this.service.createCar(dto); }

  @Post('models')
  @ApiOperation({ summary: 'ایجاد مدل خودرو و ایجاد خودکار برند/خودرو در صورت نبودن' })
  createModel(@Body() dto: CreateExternalModelDto) { return this.service.createModel(dto); }

  @Get('models')
  @ApiQuery({ name: 'search', required: false, type: String })
  listModels(@Query('search') search?: string) {
    return this.service.listModelsForSelection(search);
  }

  @Patch('models/:identifier')
  @ApiParam({ name: 'identifier', type: String })
  updateModelDetails(
    @Param('identifier') identifier: string,
    @Body() dto: UpdateModelDetailsDto,
  ) {
    return this.service.updateModelDetails(identifier, dto);
  }

  @Patch('models/:identifier/status')
  @ApiParam({ name: 'identifier', type: String })
  updateStatus(
    @Param('identifier') identifier: string,
    @Body() dto: UpdateModelStatusDto,
  ) {
    return this.service.updateStatus(identifier, dto);
  }

  @Get('models/:identifier/price-history')
  @ApiParam({ name: 'identifier', type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  priceHistory(@Param('identifier') identifier: string, @Query('page') page='1', @Query('limit') limit='30') {
    return this.service.listPriceHistory(identifier, +page, +limit);
  }

  @Get('models/:identifier/price')
  @ApiOperation({ summary: 'دریافت قیمت فعلی خودرو در سایت' })
  getModelPrice(@Param('identifier') identifier: string) {
    return this.service.getModelPrice(identifier);
  }

  @Patch('models/:identifier/price')
  @ApiOperation({ summary: 'تغییر اتمیک قیمت اصلی سایت همراه با ثبت تاریخچه در یک تراکنش' })
  updatePrice(
    @Param('identifier') identifier: string,
    @Body() dto: UpdateModelPriceDto,
    @Req() req: any,
  ) {
    const actor = String(req?.externalClient?.name || req?.externalClient?.keyPrefix || 'external-api');
    return this.service.updatePrice(identifier, dto, actor);
  }

  // Deprecated compatibility aliases: both old source values now update the same public website price.
  @Get('models/:identifier/prices')
  getLegacyPrice(@Param('identifier') identifier: string) {
    return this.service.getModelPrice(identifier);
  }

  @Patch('models/:identifier/prices/:source')
  updateLegacyPrice(
    @Param('identifier') identifier: string,
    @Param('source') source: 'mobin' | 'external',
    @Body() dto: UpdateModelPriceDto,
    @Req() req: any,
  ) {
    if (source !== 'mobin' && source !== 'external') throw new BadRequestException('پارامتر قدیمی منبع قیمت نامعتبر است');
    const actor = String(req?.externalClient?.name || req?.externalClient?.keyPrefix || 'external-api');
    return this.service.updatePrice(identifier, dto, actor);
  }


  @Put('models/:identifier/installment-plan')
  @ApiOperation({ summary: 'ثبت یا بروزرسانی اتمیک طرح اقساط مدل خودرو' })
  upsertInstallmentPlan(@Param('identifier') identifier: string, @Body() dto: UpsertInstallmentPlanDto) {
    return this.service.upsertExternalInstallmentPlan(identifier, dto);
  }

  @Post('bulk-sync')
  @ApiOperation({ summary: 'همگام‌سازی گروهی اتمیک؛ همه آیتم‌ها با هم Commit یا همگی Rollback می‌شوند' })
  bulkSync(@Body() dto: BulkCatalogSyncDto, @Req() req: any) {
    const actor = String(req?.externalClient?.name || req?.externalClient?.keyPrefix || 'external-api');
    return this.service.bulkSync(dto, actor);
  }
}
@ApiTags('Admin Catalog Price Management')
@ApiBearerAuth()
@Controller('admin/catalog')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
export class AdminSourcePricingController {
  constructor(private readonly service: ExternalCatalogService) {}

  @Get('pricing/models')
  @Permissions(Permission.PRICE_UPDATE)
  getPricingModels(@Query('search') search?: string) { return this.service.getAdminPricingModels(search); }

  @Get('dashboard/stats')
  @Permissions(Permission.DASHBOARD_READ)
  getDashboardStats() { return this.service.getCatalogDashboardStats(); }

  @Get('models/:identifier/price')
  @Permissions(Permission.PRICE_UPDATE)
  getPrice(@Param('identifier') identifier: string) { return this.service.getModelPrice(identifier); }

  @Patch('models/:identifier/price')
  @Permissions(Permission.PRICE_UPDATE)
  updateSinglePrice(@Param('identifier') identifier: string, @Body() dto: UpdateModelPriceDto, @Req() req: any) {
    const actor = String(req?.user?.email || req?.user?._id || 'admin-panel');
    return this.service.updateModelPrice(identifier, dto.price, actor, 'admin-panel');
  }

  @Get('models/:identifier/prices')
  @Permissions(Permission.PRICE_UPDATE)
  getPricesLegacy(@Param('identifier') identifier: string) { return this.service.getModelPrice(identifier); }

  @Get('models/:identifier/prices/history')
  @Permissions(Permission.PRICE_UPDATE)
  getPriceHistory(@Param('identifier') identifier: string, @Query('page') page='1', @Query('limit') limit='30') {
    return this.service.listPriceHistory(identifier, +page, +limit);
  }

  @Patch('models/:identifier/prices/:source')
  @Permissions(Permission.PRICE_UPDATE)
  updatePriceLegacy(@Param('identifier') identifier: string, @Param('source') source: 'mobin' | 'external', @Body() dto: UpdateModelPriceDto, @Req() req: any) {
    if (source !== 'mobin' && source !== 'external') throw new BadRequestException('پارامتر قدیمی منبع قیمت نامعتبر است');
    const actor = String(req?.user?.email || req?.user?._id || 'admin-panel');
    return this.service.updateModelPrice(identifier, dto.price, actor, 'admin-panel');
  }
}
