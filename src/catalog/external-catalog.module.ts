import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApiKeySchema } from '@/catalog/schemas/api-key.schema';
import { PriceHistorySchema } from '@/catalog/schemas/price-history.schema';
import {
  ProductType,
  ProductTypeSchema,
} from '@/catalog/schemas/product-type.schema';
import { Brand, BrandSchema } from '@/catalog/schemas/brand.schema';
import { Car, CarSchema } from '@/catalog/schemas/car.schema';
import { CarModel, CarModelSchema } from '@/catalog/schemas/car-model.schema';
import {
  InstallmentPlan,
  InstallmentPlanSchema,
} from '@/catalog/schemas/installment-plan.schema';
import { ExternalCatalogService } from './external-catalog.service';
import {
  AdminApiKeysController,
  ExternalCatalogController,
  AdminSourcePricingController,
} from './external-catalog.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'ApiKey', schema: ApiKeySchema },
      { name: 'PriceHistory', schema: PriceHistorySchema },
      { name: ProductType.name, schema: ProductTypeSchema },
      { name: Brand.name, schema: BrandSchema },
      { name: Car.name, schema: CarSchema },
      { name: CarModel.name, schema: CarModelSchema },
      { name: InstallmentPlan.name, schema: InstallmentPlanSchema },
    ]),
  ],
  controllers: [AdminApiKeysController, ExternalCatalogController, AdminSourcePricingController],
  providers: [ExternalCatalogService],
  exports: [ExternalCatalogService],
})
export class ExternalCatalogModule {}