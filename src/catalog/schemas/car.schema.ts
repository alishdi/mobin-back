import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

export type CarDocument = Car & Document;

@Schema({ timestamps: true })
export class Car {
  @Prop({ type: Types.ObjectId, ref: 'Brand', required: true, index: true })
  brand: Types.ObjectId;

  @Prop({ type: String, enum: ['domestic', 'imported'], required: true, index: true })
  productType: 'domestic' | 'imported';

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true, index: true })
  slug: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'CarModel' }], default: [] })
  models: Types.ObjectId[];

  @Prop({ default: '' })
  image?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const CarSchema = SchemaFactory.createForClass(Car);
CarSchema.plugin(mongoosePaginate);