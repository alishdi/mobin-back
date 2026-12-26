import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FooterDocument = Footer & Document;

@Schema({ _id: false })
export class FooterLink {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  url: string;
}

@Schema({ _id: false })
export class FooterColumn {
  @Prop({ required: true, trim: true })
  columnTitle: string;

  @Prop({ type: [FooterLink], default: [] })
  links: FooterLink[];
}

@Schema({ timestamps: true })
export class Footer {
  @Prop({ default: 'مبین خودرو' })
  siteName?: string;

  @Prop({ default: '' })
  aboutText?: string;

  @Prop({ default: '' })
  address?: string;

  @Prop({ type: [String], default: [] })
  phones?: string[];

  @Prop({ default: '' })
  workingHours?: string;

  @Prop({
    type: [
      {
        columnTitle: String,
        links: [{ title: String, url: String }],
      },
    ],
    default: [],
  })
  columns?: Array<{
    columnTitle: string;
    links: Array<{ title: string; url: string }>;
  }>;

  @Prop({ type: Object, default: {} })
  socials?: Record<string, string>;

  @Prop({ default: '' })
  copyrightText?: string;
}

export const FooterSchema = SchemaFactory.createForClass(Footer);