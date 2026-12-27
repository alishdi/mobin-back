import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConsultationRequest, ConsultationRequestSchema } from './schemas/consultation-request.schema';
import { ConsultationRequestsController } from './consultation-requests.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ConsultationRequest.name, schema: ConsultationRequestSchema },
    ]),
  ],
  controllers: [ConsultationRequestsController],
  exports: [MongooseModule],
})
export class ConsultationRequestsModule {}
