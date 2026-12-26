import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import  mongoosePaginate from 'mongoose-paginate-v2';
import { UserRole, Permission } from '../enums/role.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ required: true, unique: true, trim: true })
  phone: string;

  @Prop({ required: true })
  password: string;

  @Prop({
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.USER,
  })
  role: UserRole;

  @Prop({ type: [String], enum: Object.values(Permission), default: [] })
  permissions: Permission[];

  @Prop({ default: false })
  hasAdminPanelAccess: boolean;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isProtected: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.plugin(mongoosePaginate);
