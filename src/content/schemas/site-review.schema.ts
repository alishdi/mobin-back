import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type SiteReviewDocument = SiteReview & Document;

@Schema({ timestamps: true, collection: 'sitereviews' })
export class SiteReview extends Document {
  @Prop({ required: true, enum: ['about', 'contact'], index: true }) placement: 'about' | 'contact';
  @Prop({ required: true, trim: true, maxlength: 120 }) name: string;
  @Prop({ required: true, trim: true, maxlength: 3000 }) comment: string;
  @Prop({ default: '', maxlength: 3000 }) adminReply: string;
  @Prop({ default: 5, min: 1, max: 5 }) rating: number;
  @Prop({ default: 'pending', enum: ['pending', 'approved', 'rejected'], index: true }) status: 'pending' | 'approved' | 'rejected';
}
export const SiteReviewSchema = SchemaFactory.createForClass(SiteReview);
SiteReviewSchema.index({ placement: 1, status: 1, createdAt: -1 });
