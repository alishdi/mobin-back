import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { ProductType, ProductTypeSchema } from './schemas/product-type.schema';
import { Brand, BrandSchema } from './schemas/brand.schema';
import { Car, CarSchema } from './schemas/car.schema';
import { CarModel, CarModelSchema } from './schemas/car-model.schema';
import {
  InstallmentPlan,
  InstallmentPlanSchema,
} from './schemas/installment-plan.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ProductType.name, schema: ProductTypeSchema },
      { name: Brand.name, schema: BrandSchema },
      { name: Car.name, schema: CarSchema },
      { name: CarModel.name, schema: CarModelSchema },
      { name: InstallmentPlan.name, schema: InstallmentPlanSchema },
    ]),
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService, MongooseModule],
})
export class CatalogModule {}