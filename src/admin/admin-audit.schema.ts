import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type AdminAuditLogDocument = AdminAuditLog & Document;

@Schema({ timestamps: true, collection: 'adminauditlogs' })
export class AdminAuditLog extends Document {
  @Prop({ index: true }) actorId: string;
  @Prop({ default: '' }) actorName: string;
  @Prop({ default: '' }) actorPhone: string;
  @Prop({ default: '' , index: true}) actorRole: string;
  @Prop({ required: true, index: true }) method: string;
  @Prop({ required: true, index: true }) path: string;
  @Prop({ default: '' }) action: string;
  @Prop({ default: '' }) entity: string;
  @Prop({ default: true, index: true }) success: boolean;
  @Prop({ default: '' }) ip: string;
  @Prop({ default: '' }) userAgent: string;
}
export const AdminAuditLogSchema = SchemaFactory.createForClass(AdminAuditLog);
AdminAuditLogSchema.index({ createdAt: -1, actorRole: 1 });
