import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMenuDto {
  @ApiProperty({ example: 'محصولات' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: '/products' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ example: 'car' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateMenuDto extends PartialType(CreateMenuDto) {}

export class CreateSubMenuDto {
  @ApiProperty({ description: 'شناسه منوی والد (Menu ID)' })
  @IsMongoId()
  menu: string;

  @ApiProperty({ example: 'محصولات خودروهای داخلی' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: '/product/محصولات-خودروهای-داخلی' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateSubMenuDto extends PartialType(CreateSubMenuDto) {}

export class CreateMegaMenuDto {
  @ApiProperty({ description: 'شناسه ساب‌منوی والد (SubMenu ID)' })
  @IsMongoId()
  subMenu: string;

  @ApiProperty({ example: 'ایران خودرو' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: '/product/برند-ایران-خودرو' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ example: 'تحویل فوری' })
  @IsOptional()
  @IsString()
  badge?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateMegaMenuDto extends PartialType(CreateMegaMenuDto) {}