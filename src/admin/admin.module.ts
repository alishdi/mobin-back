import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import {
  AdminCatalogController,

} from './admin-catalog/admin-catalog.controller';
import { AdminCatalogService } from './admin-catalog/admin-catalog.service';
import { UsersModule } from '../users/users.module';
import { CatalogModule } from '../catalog/catalog.module';
import { SiteLayoutModule } from '../site-layout/site-layout.module';
import { ApiKeySchema } from '@/catalog/schemas/api-key.schema';
import { CarModelSchema } from '@/catalog/schemas/car-model.schema';
import { CarSchema } from '@/catalog/schemas/car.schema';
import { BrandSchema } from '@/catalog/schemas/brand.schema';
import { InstallmentPlanSchema } from '@/catalog/schemas/installment-plan.schema';
import { ProductTypeSchema } from '@/catalog/schemas/product-type.schema';
import { PriceHistorySchema } from '@/catalog/schemas/price-history.schema';
import { AdminManagementController } from './admin-management.controller';
import { AdminAuditLog, AdminAuditLogSchema } from './admin-audit.schema';
import { AdminAuditInterceptor } from './admin-audit.interceptor';

@Module({
  imports: [
    UsersModule,
    CatalogModule,
    SiteLayoutModule,
    MongooseModule.forFeature([
      { name: 'ApiKey', schema: ApiKeySchema },
      { name: 'CarModel', schema: CarModelSchema },
      { name: 'Car', schema: CarSchema },
      { name: 'Brand', schema: BrandSchema },
      { name: 'InstallmentPlan', schema: InstallmentPlanSchema },
      { name: 'ProductType', schema: ProductTypeSchema },
      { name: 'PriceHistory', schema: PriceHistorySchema },
      { name: AdminAuditLog.name, schema: AdminAuditLogSchema },
    ]),
  ],
  controllers: [AdminCatalogController, AdminManagementController],
  providers: [AdminCatalogService, { provide: APP_INTERCEPTOR, useClass: AdminAuditInterceptor }],
})
export class AdminModule { }