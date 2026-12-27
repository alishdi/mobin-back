import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConsultationRequestDocument = ConsultationRequest & Document & {
  /** Added by Mongoose timestamps: true. */
  createdAt: Date;
  updatedAt: Date;
};

export enum ConsultationRequestStatus {
  NEW = 'new',
  IN_PROGRESS = 'in_progress',
  CONTACTED = 'contacted',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

@Schema({ _id: false, timestamps: false })
export class ConsultationFollowUp {
  @Prop({ required: true, enum: Object.values(ConsultationRequestStatus) })
  status: ConsultationRequestStatus;

  @Prop({ type: String, trim: true, maxlength: 2000, default: '' })
  note: string;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  performedBy?: Types.ObjectId | null;

  @Prop({ type: String, trim: true, default: '' })
  performedByName: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;
}
export const ConsultationFollowUpSchema = SchemaFactory.createForClass(ConsultationFollowUp);

@Schema({ timestamps: true })
export class ConsultationRequest {
  @Prop({ required: true, trim: true, minlength: 3, maxlength: 120, index: true })
  fullName: string;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 160, index: true })
  requestedCar: string;

  @Prop({ required: true, trim: true, match: /^09\\d{9}$/, index: true })
  phone: string;

  @Prop({
    type: String,
    enum: Object.values(ConsultationRequestStatus),
    default: ConsultationRequestStatus.NEW,
    index: true,
  })
  status: ConsultationRequestStatus;

  @Prop({ type: String, trim: true, maxlength: 2000, default: '' })
  adminNote: string;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  assignedTo?: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  lastFollowUpBy?: Types.ObjectId | null;

  @Prop({ type: Date, default: null, index: true })
  lastFollowUpAt?: Date | null;

  @Prop({ type: [ConsultationFollowUpSchema], default: [] })
  followUpHistory: ConsultationFollowUp[];

  @Prop({ type: String, default: 'website' })
  source: string;
}

export const ConsultationRequestSchema = SchemaFactory.createForClass(ConsultationRequest);
ConsultationRequestSchema.index({ createdAt: -1 });
ConsultationRequestSchema.index({ status: 1, createdAt: -1 });
ConsultationRequestSchema.index({ phone: 1, createdAt: -1 });
ConsultationRequestSchema.index({ requestedCar: 1, status: 1 });
