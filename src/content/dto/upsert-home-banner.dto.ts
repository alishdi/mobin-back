import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Allow, IsBoolean, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class UpsertHomeBannerDto {
  @ApiProperty({ example: 'installment-campaign-01' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  slug: string;

  @ApiPropertyOptional({ example: '/uploads/home-banner-desktop.webp', description: 'تصویر دسکتاپ؛ در صورت عدم ارسال از image قدیمی استفاده می‌شود.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  desktopImage?: string;

  @ApiPropertyOptional({ example: '/uploads/home-banner-mobile.webp' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  mobileImage?: string;

  @ApiPropertyOptional({ example: '/uploads/home-banner.webp', description: 'فیلد سازگاری با نسخه قبلی API' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  image?: string;

  @ApiPropertyOptional({ example: 'شرایط فروش اقساطی مبین خودرو' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  alt?: string;

  @ApiPropertyOptional({ example: 'فروش اقساطی با تحویل فوری' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  title?: string;

  @ApiPropertyOptional({ example: '/content/خرید-اقساطی-خودرو' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  link?: string;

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

  // Compatibility-only fields returned by older/shared homepage admin forms.
  // They are accepted to avoid rejecting a full GET response, but the controller
  // deliberately never persists them to the banner document.
  @IsOptional() @Allow() name?: unknown;
  @IsOptional() @Allow() location?: unknown;
  @IsOptional() @Allow() quote?: unknown;
  @IsOptional() @Allow() rating?: unknown;
  @IsOptional() @Allow() number?: unknown;
  @IsOptional() @Allow() section?: unknown;
  @IsOptional() @Allow() step?: unknown;
  @IsOptional() @Allow() icon?: unknown;
  @IsOptional() @Allow() eyebrow?: unknown;
  @IsOptional() @Allow() subtitle?: unknown;
  @IsOptional() @Allow() description?: unknown;
  @IsOptional() @Allow() logo?: unknown;
  @IsOptional() @Allow() url?: unknown;
  @IsOptional() @Allow() _id?: unknown;
  @IsOptional() @Allow() createdAt?: unknown;
  @IsOptional() @Allow() updatedAt?: unknown;
}
