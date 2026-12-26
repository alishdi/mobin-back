import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

export type ProductTypeDocument = ProductType & Document;

@Schema({ collection: 'producttypes', timestamps: true })
export class ProductType {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, unique: true, trim: true, index: true })
  slug: string;

  @Prop({ type: String, enum: ['domestic', 'imported'], required: true, unique: true, index: true })
  code: 'domestic' | 'imported';

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Brand' }], default: [] })
  brands: Types.ObjectId[];

  @Prop({ default: '' })
  description?: string;

  @Prop({ default: 0 }) order: number;
  @Prop({ default: '' }) metaTitle?: string;
  @Prop({ default: '' }) metaDescription?: string;
  @Prop({ default: '' }) canonicalUrl?: string;
  @Prop({ type: [String], default: [] }) keywords?: string[];

  @Prop({ default: true })
  isActive: boolean;
}

export const ProductTypeSchema = SchemaFactory.createForClass(ProductType);
ProductTypeSchema.plugin(mongoosePaginate);