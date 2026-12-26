import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SubMenuDocument = SubMenu & Document;

@Schema({ collection: 'submenus', timestamps: true })
export class SubMenu {
  @Prop({ type: Types.ObjectId, ref: 'Menu', required: true, index: true })
  menu: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  url?: string;

  @Prop({ default: '' })
  icon?: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const SubMenuSchema = SchemaFactory.createForClass(SubMenu);