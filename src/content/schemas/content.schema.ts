import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type ContentDocument = Content & Document;
@Schema({ timestamps: true, collection: 'sitecontents' })
export class Content {
  @Prop({ required: true, enum: ['article','news','page'], index: true }) type: 'article'|'news'|'page';
  @Prop({ required: true, trim: true }) title: string;
  @Prop({ required: true, trim: true, index: true }) slug: string;
  @Prop({ default: '' }) excerpt: string;
  @Prop({ default: '' }) body: string;
  @Prop({ default: '' }) image: string;
  @Prop({ default: '' }) link: string;
  @Prop({ type: [{ title: { type: String, required: true }, description: { type: String, default: '' }, order: { type: Number, default: 0 } }], default: [] })
  steps: Array<{ title: string; description: string; order: number }>;
  @Prop({ default: '' }) category: string;
  @Prop({ default: 'draft', enum: ['draft','published'], index: true }) status: 'draft'|'published';
  @Prop({ default: '' }) metaTitle: string;
  @Prop({ default: '' }) metaDescription: string;
  @Prop({ default: '' }) canonicalUrl: string;
  @Prop({ default: [] }) keywords: string[];
  @Prop({ default: 0 }) views: number;
  @Prop({ default: null }) publishedAt?: Date;
}
export const ContentSchema = SchemaFactory.createForClass(Content);
ContentSchema.index({ type: 1, slug: 1 }, { unique: true });
ContentSchema.index({ type: 1, status: 1, publishedAt: -1 });
ContentSchema.index({ title: 'text', excerpt: 'text', body: 'text' });
