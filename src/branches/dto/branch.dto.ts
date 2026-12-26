import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  Matches,
} from 'class-validator';

export class CreateBranchDto {
  @ApiProperty({ example: 'qeytariyeh', description: 'شناسه یکتای شعبه برای URL' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(/^[\p{L}\p{N}-]+$/u, { message: 'شناسه شعبه فقط می‌تواند شامل حروف، اعداد و خط تیره باشد' })
  slug: string;

  @ApiProperty({ example: 'شعبه قیطریه' })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  name: string;

  @ApiPropertyOptional({ example: 'تهران', default: 'تهران' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ example: 'تهران' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string;

  @ApiProperty({ example: 'تهران، ابتدای بلوار قیطریه، نبش خیابان تواضعی، پلاک ۱۵' })
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  address: string;

  @ApiProperty({ example: '021-78118' })
  @IsString()
  @MinLength(5)
  @MaxLength(40)
  phone: string;

  @ApiPropertyOptional({ example: '021-XXXXXXXX' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  secondaryPhone?: string;

  @ApiPropertyOptional({ example: 'https://maps.google.com/?q=35.8,51.4' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  mapUrl?: string;

  @ApiPropertyOptional({ example: 35.804, minimum: -90, maximum: 90 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ example: 51.43, minimum: -180, maximum: 180 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({ example: 'شنبه تا چهارشنبه، ۹ تا ۱۸' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  workingHours?: string;

  @ApiPropertyOptional({ example: 'ارائه مشاوره خرید اقساطی خودرو' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 1, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }) => value === 'false' || value === '0' || value === 0 ? false : value === 'true' || value === '1' || value === 1 ? true : value)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateBranchDto {
  @ApiPropertyOptional({ example: 'qeytariyeh' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(/^[\p{L}\p{N}-]+$/u)
  slug?: string;

  @ApiPropertyOptional({ example: 'شعبه قیطریه' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  name?: string;

  @ApiPropertyOptional({ example: 'تهران' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ example: 'تهران' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string;

  @ApiPropertyOptional({ example: 'تهران، ابتدای بلوار قیطریه، نبش خیابان تواضعی، پلاک ۱۵' })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  address?: string;

  @ApiPropertyOptional({ example: '021-78118' })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(40)
  phone?: string;

  @ApiPropertyOptional({ example: '021-XXXXXXXX' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  secondaryPhone?: string;

  @ApiPropertyOptional({ example: 'https://maps.google.com/?q=35.8,51.4' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  mapUrl?: string;

  @ApiPropertyOptional({ example: 35.804, minimum: -90, maximum: 90 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ example: 51.43, minimum: -180, maximum: 180 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({ example: 'شنبه تا چهارشنبه، ۹ تا ۱۸' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  workingHours?: string;

  @ApiPropertyOptional({ example: 'ارائه مشاوره خرید اقساطی خودرو' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 1, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }) => value === 'false' || value === '0' || value === 0 ? false : value === 'true' || value === '1' || value === 1 ? true : value)
  @IsBoolean()
  isActive?: boolean;
}
