import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsMongoId,
  IsArray,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductPageDto {
  @ApiProperty({ example: 'صفحه ویژه فروش اقساطی خودروهای پرطرفدار' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'فروش-اقساطی-خودروهای-پرطرفدار' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported', 'all'], default: 'all' })
  @IsOptional()
  @IsEnum(['domestic', 'imported', 'all'])
  productType?: 'domestic' | 'imported' | 'all';

  @ApiPropertyOptional()
  @IsOptional()
  @IsMongoId()
  brand?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  products?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  seoTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  seoDescription?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
