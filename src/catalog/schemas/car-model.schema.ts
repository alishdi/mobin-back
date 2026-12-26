import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Document, Types } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

export type CarModelDocument = CarModel & Document;

@Schema({ timestamps: true })
export class CarModel {
  @ApiProperty({ type: String })
  @Prop({ type: Types.ObjectId, ref: 'Car', required: true, index: true })
  car: Types.ObjectId;

  @ApiProperty({ type: String })
  @Prop({ type: Types.ObjectId, ref: 'Brand', required: true, index: true })
  brand: Types.ObjectId;

  @ApiProperty({ enum: ['domestic', 'imported'] })
  @Prop({
    type: String,
    enum: ['domestic', 'imported'],
    required: true,
    index: true,
  })
  productType: 'domestic' | 'imported';

  @ApiPropertyOptional({ example: 'EXT-BMW-730LI-01' })
  @Prop({
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    index: true,
    default: undefined,
  })
  externalCode?: string;

  @ApiProperty({ example: '730Li لانگ ۱۴۰۴' })
  @Prop({ required: true, trim: true })
  title: string;

  @ApiProperty({ example: 'bmw-730li-long-1404' })
  @Prop({ required: true, unique: true, trim: true, index: true })
  slug: string;

  @ApiProperty({ example: 2025 })
  @Prop({ required: true })
  year: number;

  @ApiProperty({ example: 14500000000 })
  @Prop({ required: true })
  price: number;

  @ApiProperty({ example: 'صفر کیلومتر' })
  @Prop({ default: 'صفر کیلومتر' })
  mileageStatus: string;

  @ApiProperty({ type: [String], example: ['رادار خط‌خوان', 'سقف پانوراما'] })
  @Prop({ type: [String], default: [] })
  options: string[];

  @ApiPropertyOptional({ type: String, nullable: true })
  @Prop({ type: Types.ObjectId, ref: 'InstallmentPlan', default: null })
  installmentPlan?: Types.ObjectId;

  @ApiProperty({ example: true })
  @Prop({ default: '' }) metaTitle?: string;
  @Prop({ default: '' }) metaDescription?: string;
  @Prop({ default: '' }) canonicalUrl?: string;
  @Prop({ type: [String], default: [] }) keywords?: string[];

  @Prop({ default: true })
  isAvailable: boolean;

  @ApiProperty({ example: true })
  @Prop({ default: true })
  isActive: boolean;
}

export const CarModelSchema = SchemaFactory.createForClass(CarModel);
CarModelSchema.plugin(mongoosePaginate);