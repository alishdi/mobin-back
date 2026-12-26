import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SeoSettingsDocument = SeoSettings & Document;

@Schema({ timestamps: true, collection: 'seosettings' })
export class SeoSettings extends Document {
  @Prop({ required: true, unique: true, default: 'site' }) key: string;
  @Prop({ default: 'مبین خودرو' }) siteName: string;
  @Prop({ default: 'مبین خودرو | فروش اقساط خودروهای داخلی و وارداتی' }) defaultTitle: string;
  @Prop({ default: 'شرایط فروش اقساطی خودروهای داخلی و وارداتی در مبین خودرو؛ بررسی قیمت، پیش‌پرداخت و جدول اقساط.' }) defaultDescription: string;
  @Prop({ default: 'فروش اقساطی خودروهای داخلی و وارداتی | مبین خودرو' }) homeTitle: string;
  @Prop({ default: 'فروش اقساطی خودرو با شرایط شفاف، بدون ضامن و اقساط منعطف؛ مشاهده برندها، خودروها و جدول اقساط مبین خودرو.' }) homeDescription: string;
  @Prop({ default: '/logo2.png' }) defaultOgImage: string;
  @Prop({ default: 'مبین خودرو' }) organizationName: string;
  @Prop({ default: 'https://mobinkhodro.com/logo2.png' }) organizationLogo: string;
  @Prop({ default: '' }) googleSiteVerification: string;
  @Prop({ type: [String], default: [] }) defaultKeywords: string[];
  @Prop({ default: true }) robotsIndex: boolean;
  @Prop({ default: true }) robotsFollow: boolean;
}

export const SeoSettingsSchema = SchemaFactory.createForClass(SeoSettings);
