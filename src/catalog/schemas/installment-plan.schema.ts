import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ _id: false })
export class InstallmentTierSchemaClass {
  @ApiProperty({ example: 24 })
  @Prop({ required: true })
  months: number;

  @ApiProperty({ example: 185000000 })
  @Prop({ required: true })
  monthlyInstallment: number;

  @ApiProperty({ example: 1000000000 })
  @Prop({ required: true, default: 0 })
  secondDownPaymentAfter2Months: number;

  @ApiProperty({ example: 500000000 })
  @Prop({ required: true, default: 0 })
  secondDownPaymentAfter7Months: number;
}

export const InstallmentTierSchema = SchemaFactory.createForClass(
  InstallmentTierSchemaClass,
);

export type InstallmentPlanDocument = HydratedDocument<InstallmentPlan>;

@Schema({ timestamps: true })
export class InstallmentPlan {
  @ApiProperty({ type: String })
  @Prop({
    type: Types.ObjectId,
    ref: 'CarModel',
    required: true,
    unique: true,
    index: true,
  })
  carModel: Types.ObjectId;

  @ApiProperty({ example: 3500000000 })
  @Prop({ required: true })
  firstDownPayment: number;

  @ApiProperty({ example: 1000000000 })
  @Prop({ type: Number, required: true, default: 0, min: 0 })
  secondDownPaymentAfter2Months: number;

  @ApiProperty({ example: 500000000 })
  @Prop({ type: Number, required: true, default: 0, min: 0 })
  secondDownPaymentAfter7Months: number;

  @ApiProperty({ example: 'بدون ضامن' })
  @Prop({ default: 'بدون ضامن' })
  guarantorStatus: string;

  @ApiProperty({ example: 'تحویل یک‌ساعته' })
  @Prop({ default: 'تحویل یک‌ساعته' })
  deliveryStatus: string;

  @ApiProperty({ type: [InstallmentTierSchemaClass] })
  @Prop({ type: [InstallmentTierSchema], default: [] })
  tiers: InstallmentTierSchemaClass[];

  @ApiProperty({ example: true })
  @Prop({ default: true })
  isActive: boolean;
}

export const InstallmentPlanSchema =
  SchemaFactory.createForClass(InstallmentPlan);