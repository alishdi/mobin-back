import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export type CatalogOrigin = 'domestic' | 'imported';

const toOptionalString = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null) return undefined;
  const s = String(value).trim();
  return s.length > 0 ? s : undefined;
};

const toOptionalBoolean = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  const s = String(value).trim().toLowerCase();
  if (s === 'true' || s === '1') return true;
  if (s === 'false' || s === '0') return false;
  return undefined;
};

const toOptionalStringArray = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((v) => String(v).trim()).filter(Boolean);
        }
      } catch {
        // fallback to comma split
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
};

export class AdminCatalogQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'جستجو روی عنوان، اسلاگ، کد خارجی یا نام' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  brandId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  carId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsDateString()
  toDate?: string;

  @ApiPropertyOptional({ example: 'createdAt' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc', '1', '-1'])
  sortOrder?: 'asc' | 'desc' | '1' | '-1' = 'desc';
}

export class UpdateAvailabilityDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;
}

export class BulkAvailabilityDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsMongoId({ each: true })
  ids: string[];

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;
}

// ==================== ProductType ====================

export class CreateAdminProductTypeDto {
  @ApiProperty({ example: 'خودروهای وارداتی' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value).trim())
  title: string;

  @ApiPropertyOptional({ example: 'imported-vehicles' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiProperty({ enum: ['domestic', 'imported'], example: 'imported' })
  @IsEnum(['domestic', 'imported'])
  code: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  description?: string;


  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaDescription?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() canonicalUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @Transform(toOptionalStringArray) @IsArray() @IsString({ each: true }) keywords?: string[];

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdateAdminProductTypeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  code?: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  description?: string;


  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaDescription?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() canonicalUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @Transform(toOptionalStringArray) @IsArray() @IsString({ each: true }) keywords?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;
}

// ==================== Brand ====================

export class CreateAdminBrandDto {
  @ApiProperty({ example: 'مرسدس بنز' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value).trim())
  name: string;

  @ApiPropertyOptional({ example: 'mercedes-benz' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiProperty({ enum: ['domestic', 'imported'], example: 'imported' })
  @IsEnum(['domestic', 'imported'])
  productType: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  productTypeRef?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  logo?: string;


  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaDescription?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() canonicalUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @Transform(toOptionalStringArray) @IsArray() @IsString({ each: true }) keywords?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdateAdminBrandDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  productTypeRef?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  logo?: string;


  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaDescription?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() canonicalUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @Transform(toOptionalStringArray) @IsArray() @IsString({ each: true }) keywords?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;
}

// ==================== Car ====================

export class CreateAdminCarDto {
  @ApiProperty()
  @IsMongoId()
  brand: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: CatalogOrigin;

  @ApiProperty({ example: 'BMW 730Li' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value).trim())
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  image?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdateAdminCarDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  brand?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  image?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;
}

// ==================== CarModel ====================

export class CreateAdminCarModelDto {
  @ApiProperty()
  @IsMongoId()
  car: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  brand?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: CatalogOrigin;

  @ApiPropertyOptional({ example: 'EXT-730LI-01' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  externalCode?: string;

  @ApiProperty({ example: '730Li لانگ ۱۴۰۴' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value).trim())
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiProperty({ example: 2025 })
  @Type(() => Number)
  @IsNumber()
  @Min(1900)
  @Max(2100)
  year: number;

  @ApiProperty({ example: 14500000000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ default: 'صفر کیلومتر' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  mileageStatus?: string = 'صفر کیلومتر';

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(toOptionalStringArray)
  @IsArray()
  @IsString({ each: true })
  options?: string[];


  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaDescription?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() canonicalUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @Transform(toOptionalStringArray) @IsArray() @IsString({ each: true }) keywords?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isAvailable?: boolean = true;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdateAdminCarModelDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  car?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsMongoId()
  brand?: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: CatalogOrigin;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  externalCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  mileageStatus?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(toOptionalStringArray)
  @IsArray()
  @IsString({ each: true })
  options?: string[];


  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() metaDescription?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(toOptionalString) @IsString() canonicalUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @Transform(toOptionalStringArray) @IsArray() @IsString({ each: true }) keywords?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;
}

// ==================== InstallmentPlan ====================

export class InstallmentTierDto {
  @ApiProperty({ example: 24 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  months: number;

  @ApiProperty({ example: 180000000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monthlyInstallment: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  secondDownPaymentAfter2Months?: number = 0;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  secondDownPaymentAfter7Months?: number = 0;
}

export class UpsertAdminInstallmentPlanDto {
  @ApiProperty()
  @IsMongoId()
  carModel: string;

  @ApiProperty({ example: 3500000000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  firstDownPayment: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  secondDownPaymentAfter2Months?: number = 0;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  secondDownPaymentAfter7Months?: number = 0;

  @ApiPropertyOptional({ default: 'بدون ضامن' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  guarantorStatus?: string = 'بدون ضامن';

  @ApiPropertyOptional({ default: 'تحویل یک‌ساعته' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  deliveryStatus?: string = 'تحویل یک‌ساعته';

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean = true;

  @ApiProperty({ type: [InstallmentTierDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InstallmentTierDto)
  tiers: InstallmentTierDto[];
}