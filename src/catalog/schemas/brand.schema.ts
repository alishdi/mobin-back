import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

export type BrandDocument = Brand & Document;

@Schema({ timestamps: true })
export class Brand {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true, index: true })
  slug: string;

  @Prop({ type: String, enum: ['domestic', 'imported'], required: true, index: true })
  productType: 'domestic' | 'imported';

  @Prop({ type: Types.ObjectId, ref: 'ProductType', required: false })
  productTypeRef?: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Car' }], default: [] })
  cars: Types.ObjectId[];

  @Prop({ default: '' })
  logo?: string;

  @Prop({ default: '' }) metaTitle?: string;
  @Prop({ default: '' }) metaDescription?: string;
  @Prop({ default: '' }) canonicalUrl?: string;
  @Prop({ type: [String], default: [] }) keywords?: string[];

  @Prop({ default: true })
  isActive: boolean;
}

export const BrandSchema = SchemaFactory.createForClass(Brand);
BrandSchema.plugin(mongoosePaginate);