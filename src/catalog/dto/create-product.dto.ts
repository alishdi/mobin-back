import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsMongoId,
  IsNumber,
  IsArray,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'IKCO-207-PANORAMA-1404' })
  @IsString()
  @IsNotEmpty()
  externalCode: string;

  @ApiProperty({ enum: ['domestic', 'imported'], example: 'domestic' })
  @IsEnum(['domestic', 'imported'])
  productType: 'domestic' | 'imported';

  @ApiProperty({ example: 'پژو 207 پانوراما' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'فروش-اقساطی-پژو-207-پانوراما' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty()
  @IsMongoId()
  brand: string;

  @ApiProperty()
  @IsMongoId()
  car: string;

  @ApiProperty()
  @IsMongoId()
  carModel: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsMongoId()
  installmentPlan?: string;

  @ApiProperty({ example: 980000000 })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 1404 })
  @IsNumber()
  year: number;

  @ApiPropertyOptional({ example: 'موجود' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ example: 'صفر کیلومتر' })
  @IsOptional()
  @IsString()
  mileage?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional({ example: 'بدون ضامن' })
  @IsOptional()
  @IsString()
  guarantorStatus?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  stock?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
