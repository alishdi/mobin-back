import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MegaMenuDocument = MegaMenu & Document;

@Schema({ collection: 'megamenus', timestamps: true })
export class MegaMenu {
  @Prop({ type: Types.ObjectId, ref: 'SubMenu', required: true, index: true })
  subMenu: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  url?: string;

  @Prop({ default: '' })
  image?: string;

  @Prop({ default: '' })
  badge?: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const MegaMenuSchema = SchemaFactory.createForClass(MegaMenu);