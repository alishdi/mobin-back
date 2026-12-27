import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Allow, IsBoolean, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class UpsertHomeMediaDto {
  @ApiProperty({ example: 'asr-iran' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  slug: string;

  @ApiProperty({ example: 'عصر ایران' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ example: '/content/media/asr-iran.jpg', description: 'مسیر تصویر لوگوی رسانه؛ پسوند و مسیر ارسالی بدون تغییر ذخیره می‌شود.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  logo?: string;

  @ApiPropertyOptional({ example: '/content/media/asr-iran.jpg', description: 'Alias سازگاری برای فرم‌هایی که تصویر را با image ارسال می‌کنند.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  image?: string;

  @ApiPropertyOptional({ example: 'https://asriran.com/news/123', description: 'لینک خبر اختیاری است؛ رسانه‌های صرفاً نمایشی می‌توانند بدون لینک باشند.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  url?: string;

  @ApiPropertyOptional({ example: 'https://asriran.com/news/123' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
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

  // Compatibility-only fields from the shared homepage editor/GET response.
  // They are intentionally ignored by the persistence mapper.
  @IsOptional() @Allow() title?: unknown;
  @IsOptional() @Allow() alt?: unknown;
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
  @IsOptional() @Allow() desktopImage?: unknown;
  @IsOptional() @Allow() mobileImage?: unknown;
  @IsOptional() @Allow() _id?: unknown;
  @IsOptional() @Allow() createdAt?: unknown;
  @IsOptional() @Allow() updatedAt?: unknown;
}
