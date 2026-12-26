import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, collection: 'hometestimonials' })
export class HomeTestimonial extends Document {
  @Prop({ required: true, unique: true, trim: true }) slug: string;
  @Prop({ required: true }) name: string;
  @Prop({ default: '' }) location: string;
  @Prop({ default: '' }) quote: string;
  @Prop({ default: 5 }) rating: number;
  @Prop({ default: '' }) image: string;
  @Prop({ default: 0 }) order: number;
  @Prop({ default: true, index: true }) isActive: boolean;
  @Prop({ default: false }) isDemo: boolean;
}
export const HomeTestimonialSchema = SchemaFactory.createForClass(HomeTestimonial);
HomeTestimonialSchema.index({ isActive: 1, order: 1 });

@Schema({ timestamps: true, collection: 'homemedia' })
export class HomeMedia extends Document {
  @Prop({ required: true, unique: true, trim: true }) slug: string;
  @Prop({ required: true }) name: string;
  @Prop({ default: '' }) logo: string;
  @Prop({ default: '' }) url: string;
  @Prop({ default: 0 }) order: number;
  @Prop({ default: true, index: true }) isActive: boolean;
}
export const HomeMediaSchema = SchemaFactory.createForClass(HomeMedia);

@Schema({ timestamps: true, collection: 'homefeatures' })
export class HomeFeature extends Document {
  @Prop({ required: true, unique: true, trim: true }) slug: string;
  @Prop({ default: 'easy' }) section: string;
  @Prop({ default: '' }) step: string;
  @Prop({ default: '' }) icon: string;
  @Prop({ default: '' }) subtitle: string;
  @Prop({ required: true }) eyebrow: string;
  @Prop({ required: true }) title: string;
  @Prop({ default: '' }) description: string;
  @Prop({ default: 0 }) order: number;
  @Prop({ default: true, index: true }) isActive: boolean;
}
export const HomeFeatureSchema = SchemaFactory.createForClass(HomeFeature);

@Schema({ timestamps: true, collection: 'homebanners' })
export class HomeBanner extends Document {
  @Prop({ required: true, unique: true, trim: true }) slug: string;
  // `image` is retained as a legacy alias for older clients.
  @Prop({ default: '' }) image: string;
  @Prop({ default: '' }) desktopImage: string;
  @Prop({ default: '' }) mobileImage: string;
  @Prop({ default: 'فروش اقساطی خودرو مبین خودرو' }) alt: string;
  @Prop({ default: '' }) title: string;
  @Prop({ default: '' }) link: string;
  @Prop({ default: 0 }) order: number;
  @Prop({ default: true, index: true }) isActive: boolean;
}
export const HomeBannerSchema = SchemaFactory.createForClass(HomeBanner);
HomeBannerSchema.index({ isActive: 1, order: 1 });
