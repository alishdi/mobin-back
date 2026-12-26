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

export class CreateCarModelDto {
  @ApiProperty()
  @IsMongoId()
  car: string;

  @ApiProperty()
  @IsMongoId()
  brand: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: 'domestic' | 'imported';

  @ApiProperty({ example: '207 پانوراما' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ example: 1404 })
  @IsNumber()
  year: number;

  @ApiPropertyOptional({ example: 'صفر کیلومتر' })
  @IsOptional()
  @IsString()
  mileageStatus?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
