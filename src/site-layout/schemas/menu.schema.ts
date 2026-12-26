import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MenuDocument = Menu & Document;

@Schema({ collection: 'menus', timestamps: true })
export class Menu {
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

export const MenuSchema = SchemaFactory.createForClass(Menu);