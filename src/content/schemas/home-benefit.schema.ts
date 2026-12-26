import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type HomeBenefitDocument = HomeBenefit & Document;

@Schema({ timestamps: true, collection: 'homebenefits' })
export class HomeBenefit extends Document {
  @Prop({ required: true, unique: true, trim: true }) slug: string;
  @Prop({ required: true, min: 1, max: 10, index: true }) number: number;
  @Prop({ required: true, trim: true }) title: string;
  @Prop({ default: '' }) subtitle: string;
  @Prop({ default: '' }) description: string;
  @Prop({ default: 0, index: true }) order: number;
  @Prop({ default: true, index: true }) isActive: boolean;
}
export const HomeBenefitSchema = SchemaFactory.createForClass(HomeBenefit);
HomeBenefitSchema.index({ isActive: 1, order: 1, number: 1 });
