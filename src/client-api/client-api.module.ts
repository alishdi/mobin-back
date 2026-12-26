import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  InstallmentPlan,
  InstallmentPlanSchema,
} from '../catalog/schemas/installment-plan.schema';
import { ClientApiService } from './client-api.service';
import { ClientApiController } from './client-api.controller';
import { CatalogModule } from '../catalog/catalog.module';

@Module({
  imports: [
    CatalogModule,
    MongooseModule.forFeature([
      { name: InstallmentPlan.name, schema: InstallmentPlanSchema },
    ]),
  ],
  controllers: [ClientApiController],
  providers: [ClientApiService],
})
export class ClientApiModule {}
