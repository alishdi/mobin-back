import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BranchDocument = Branch & Document;

@Schema({ timestamps: true, collection: 'branches' })
export class Branch {
  @Prop({ required: true, unique: true, trim: true, index: true })
  slug: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: 'تهران', trim: true })
  city: string;

  @Prop({ default: '', trim: true })
  province: string;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ default: '', trim: true })
  secondaryPhone: string;


  @Prop({ default: '', trim: true })
  mapUrl: string;

  @Prop({ type: Number, min: -90, max: 90, default: null })
  latitude?: number;

  @Prop({ type: Number, min: -180, max: 180, default: null })
  longitude?: number;

  @Prop({ default: '', trim: true })
  workingHours: string;

  @Prop({ default: '', trim: true })
  description: string;

  @Prop({ default: 0, index: true })
  order: number;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const BranchSchema = SchemaFactory.createForClass(Branch);
BranchSchema.index({ isActive: 1, order: 1, city: 1 });
