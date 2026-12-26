import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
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
import {
  AdminCatalogService,
  AdminPaginatedList,
} from './admin-catalog.service';
import { BrandDocument } from '@/catalog/schemas/brand.schema';
import { CarDocument } from '@/catalog/schemas/car.schema';
import { CarModelDocument } from '@/catalog/schemas/car-model.schema';
import { ProductTypeDocument } from '@/catalog/schemas/product-type.schema';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { Permissions } from '@/auth/decorators/permissions.decorator';
import { Permission, UserRole } from '@/users/enums/role.enum';

@ApiTags('Admin Catalog')
@Controller('admin/catalog')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
export class AdminCatalogController {
  constructor(private readonly adminCatalogService: AdminCatalogService) {}

  // ==================== ProductType ====================
  @Post('product-types')
  @ApiOperation({ summary: 'ایجاد نوع محصول (داخلی / وارداتی)' })
  @Permissions(Permission.CATALOG_MANAGE)
  createProductType(
    @Body() dto: CreateAdminProductTypeDto,
  ): Promise<ProductTypeDocument> {
    return this.adminCatalogService.createProductType(dto);
  }

  @Get('product-types')
  @ApiOperation({ summary: 'لیست انواع محصول با صفحه‌بندی، جستجو و فیلتر تاریخ' })
  @Permissions(Permission.CATALOG_MANAGE)
  listProductTypes(
    @Query() query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    return this.adminCatalogService.listProductTypes(query);
  }

  @Get('product-types/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CATALOG_MANAGE)
  getProductTypeById(@Param('id') id: string): Promise<Record<string, any>> {
    return this.adminCatalogService.getProductTypeById(id);
  }

  @Patch('product-types/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CATALOG_MANAGE)
  updateProductType(
    @Param('id') id: string,
    @Body() dto: UpdateAdminProductTypeDto,
  ): Promise<Record<string, any>> {
    return this.adminCatalogService.updateProductType(id, dto);
  }

  @Delete('product-types/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CATALOG_MANAGE)
  deleteProductType(
    @Param('id') id: string,
  ): Promise<{ deleted: true; _id: string }> {
    return this.adminCatalogService.deleteProductType(id);
  }

  // ==================== Brand ====================
  @Post('brands')
  @ApiOperation({ summary: 'ایجاد برند زیرمجموعه نوع محصول' })
  @Permissions(Permission.BRAND_MANAGE)
  createBrand(@Body() dto: CreateAdminBrandDto): Promise<BrandDocument> {
    return this.adminCatalogService.createBrand(dto);
  }

  @Get('brands')
  @ApiOperation({ summary: 'لیست برندها با صفحه‌بندی، جستجو و فیلتر تاریخ' })
  @Permissions(Permission.BRAND_MANAGE)
  listBrands(
    @Query() query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    return this.adminCatalogService.listBrands(query);
  }

  @Get('brands/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.BRAND_MANAGE)
  getBrandById(@Param('id') id: string): Promise<Record<string, any>> {
    return this.adminCatalogService.getBrandById(id);
  }

  @Patch('brands/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.BRAND_MANAGE)
  updateBrand(
    @Param('id') id: string,
    @Body() dto: UpdateAdminBrandDto,
  ): Promise<Record<string, any>> {
    return this.adminCatalogService.updateBrand(id, dto);
  }

  @Delete('brands/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.BRAND_MANAGE)
  deleteBrand(
    @Param('id') id: string,
  ): Promise<{ deleted: true; _id: string }> {
    return this.adminCatalogService.deleteBrand(id);
  }

  // ==================== Car ====================
  @Post('cars')
  @ApiOperation({ summary: 'ایجاد خودرو زیرمجموعه برند' })
  @Permissions(Permission.CAR_MANAGE)
  createCar(@Body() dto: CreateAdminCarDto): Promise<CarDocument> {
    return this.adminCatalogService.createCar(dto);
  }

  @Get('cars')
  @ApiOperation({ summary: 'لیست خودروها با صفحه‌بندی، جستجو و فیلتر تاریخ' })
  @Permissions(Permission.CAR_MANAGE)
  listCars(
    @Query() query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    return this.adminCatalogService.listCars(query);
  }

  @Get('cars/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MANAGE)
  getCarById(@Param('id') id: string): Promise<Record<string, any>> {
    return this.adminCatalogService.getCarById(id);
  }

  @Patch('cars/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MANAGE)
  updateCar(
    @Param('id') id: string,
    @Body() dto: UpdateAdminCarDto,
  ): Promise<Record<string, any>> {
    return this.adminCatalogService.updateCar(id, dto);
  }

  @Delete('cars/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MANAGE)
  deleteCar(
    @Param('id') id: string,
  ): Promise<{ deleted: true; _id: string }> {
    return this.adminCatalogService.deleteCar(id);
  }

  // ==================== CarModel ====================
  @Post('models')
  @ApiOperation({ summary: 'ایجاد مدل/تیپ خودرو با شناسه اختصاصی اختیاری' })
  @Permissions(Permission.CAR_MODEL_MANAGE)
  createCarModel(
    @Body() dto: CreateAdminCarModelDto,
  ): Promise<CarModelDocument> {
    return this.adminCatalogService.createCarModel(dto);
  }

  @Get('models')
  @ApiOperation({ summary: 'لیست مدل‌های خودرو با صفحه‌بندی، جستجو و فیلتر تاریخ' })
  @Permissions(Permission.CAR_MODEL_MANAGE)
  listCarModels(
    @Query() query: AdminCatalogQueryDto,
  ): Promise<AdminPaginatedList<Record<string, any>>> {
    return this.adminCatalogService.listCarModels(query);
  }

  @Get('models/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MODEL_MANAGE)
  getCarModelById(@Param('id') id: string): Promise<Record<string, any>> {
    return this.adminCatalogService.getCarModelById(id);
  }

  @Patch('models/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MODEL_MANAGE)
  updateCarModel(
    @Param('id') id: string,
    @Body() dto: UpdateAdminCarModelDto,
  ): Promise<Record<string, any>> {
    return this.adminCatalogService.updateCarModel(id, dto);
  }

  @Patch('models/:id/availability')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MODEL_MANAGE)
  updateCarModelAvailability(
    @Param('id') id: string,
    @Body() dto: UpdateAvailabilityDto,
  ): Promise<Record<string, any>> {
    return this.adminCatalogService.updateCarModelAvailability(id, dto);
  }

  @Patch('models/bulk/availability')
  @Permissions(Permission.CAR_MODEL_MANAGE)
  bulkUpdateCarModelsAvailability(
    @Body() dto: BulkAvailabilityDto,
  ): Promise<{ matchedCount: number; modifiedCount: number }> {
    return this.adminCatalogService.bulkUpdateCarModelsAvailability(dto);
  }

  @Delete('models/:id')
  @ApiParam({ name: 'id', type: String })
  @Permissions(Permission.CAR_MODEL_MANAGE)
  deleteCarModel(
    @Param('id') id: string,
  ): Promise<{ deleted: true; _id: string }> {
    return this.adminCatalogService.deleteCarModel(id);
  }

  // ==================== InstallmentPlan ====================
  @Get('models/:carModelId/installment-plan')
  @ApiParam({ name: 'carModelId', type: String })
  @Permissions(Permission.INSTALLMENT_MANAGE)
  getInstallmentPlan(
    @Param('carModelId') carModelId: string,
  ): Promise<Record<string, any> | null> {
    return this.adminCatalogService.getInstallmentPlanByCarModel(carModelId);
  }

  @Put('installment-plan')
  @ApiOperation({ summary: 'ثبت یا بروزرسانی پلن اقساط اختصاصی CarModel' })
  @Permissions(Permission.INSTALLMENT_MANAGE)
  upsertInstallmentPlan(
    @Body() dto: UpsertAdminInstallmentPlanDto,
  ): Promise<Record<string, any>> {
    return this.adminCatalogService.upsertInstallmentPlan(dto);
  }

  @Delete('models/:carModelId/installment-plan')
  @ApiParam({ name: 'carModelId', type: String })
  @Permissions(Permission.INSTALLMENT_MANAGE)
  deleteInstallmentPlan(
    @Param('carModelId') carModelId: string,
  ): Promise<{ deleted: boolean; carModel: string }> {
    return this.adminCatalogService.deleteInstallmentPlanByCarModel(carModelId);
  }
}