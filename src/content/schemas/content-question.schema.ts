import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ContentQuestionDocument = ContentQuestion & Document;

@Schema({ timestamps: true, collection: 'contentquestions' })
export class ContentQuestion {
  @Prop({ required: true, enum: ['article', 'news'], index: true }) contentType: 'article' | 'news';
  @Prop({ required: true, index: true }) contentSlug: string;
  @Prop({ required: true, enum: ['faq', 'user'], default: 'faq', index: true }) kind: 'faq' | 'user';
  @Prop({ required: true, trim: true, maxlength: 500 }) question: string;
  @Prop({ default: '', maxlength: 5000 }) answer: string;
  @Prop({ default: '', trim: true, maxlength: 120 }) authorName: string;
  @Prop({ default: '', trim: true, maxlength: 30 }) authorPhone: string;
  @Prop({ default: 'published', enum: ['pending', 'answered', 'published', 'rejected'], index: true }) status: 'pending' | 'answered' | 'published' | 'rejected';
  @Prop({ default: 0, index: true }) order: number;
}

export const ContentQuestionSchema = SchemaFactory.createForClass(ContentQuestion);
ContentQuestionSchema.index({ contentType: 1, contentSlug: 1, kind: 1, status: 1, order: 1, createdAt: -1 });
