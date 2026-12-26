import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SliderDocument = Slider & Document;

@Schema({ timestamps: true })
export class Slider {
  @Prop({ required: true })
  title: string;

  @Prop({ default: '' })
  subtitle?: string;

  @Prop({ required: true })
  imageUrl: string;

  @Prop({ default: '' })
  mobileImageUrl?: string;

  @Prop({ default: '' })
  linkUrl?: string;

  @Prop({ default: 0 })
  order?: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const SliderSchema = SchemaFactory.createForClass(Slider);
