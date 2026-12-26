import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class FooterLinkDto {
  @ApiPropertyOptional({ example: 'فروش اقساطی دنا' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: '/product/dena' })
  @IsOptional()
  @IsString()
  url?: string;
}

export class FooterColumnDto {
  @ApiPropertyOptional({ example: 'خودروها' })
  @IsOptional()
  @IsString()
  columnTitle?: string;

  @ApiPropertyOptional({ type: [FooterLinkDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FooterLinkDto)
  links?: FooterLinkDto[];
}

export class UpsertFooterDto {
  @ApiPropertyOptional({ example: 'مبین خودرو' })
  @IsOptional()
  @IsString()
  siteName?: string;

  @ApiPropertyOptional({
    example:
      'تجربه خرید اقساطی خودرو با شرایط شفاف، تحویل یک‌ساعته، بدون ضامن و اقساط تا ۷۲ ماه.',
  })
  @IsOptional()
  @IsString()
  aboutText?: string;

  @ApiPropertyOptional({
    example:
      'شعبه قیطریه||تهران، ابتدای بلوار قیطریه (جنوب به شمال)، نبش خیابان تواضعی، پلاک ۱۵',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    example: [
      'شعبه قیطریه|021-78118',
      'شعبه پونک|021-48280',
      'شعبه البرز|026-33113',
    ],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  phones?: string[];

  @ApiPropertyOptional({ example: 'خیابان‌های شهر منتظرتن!' })
  @IsOptional()
  @IsString()
  workingHours?: string;

  @ApiPropertyOptional({ type: [FooterColumnDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FooterColumnDto)
  columns?: FooterColumnDto[];

  @ApiPropertyOptional({
    example: {
      instagram: 'https://instagram.com',
      email: 'mailto:info@mobinkhodro.ir',
    },
  })
  @IsOptional()
  @IsObject()
  socials?: Record<string, string>;

  @ApiPropertyOptional({
    example:
      'مبین خودرو ماندگار | شماره ثبت ۵۳۷۶۷۱ | تمامی حقوق محفوظ است ©',
  })
  @IsOptional()
  @IsString()
  copyrightText?: string;
}