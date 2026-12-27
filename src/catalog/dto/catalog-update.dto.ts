import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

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

export class UpdateModelDetailsDto {
  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @Transform(toOptionalString)
  @IsEnum(['domestic', 'imported'])
  productType?: 'domestic' | 'imported';

  @ApiPropertyOptional({ example: 'مرسدس بنز' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  brandName?: string;

  @ApiPropertyOptional({ example: 'C200' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  carName?: string;

  @ApiPropertyOptional({ example: 'C200 آوانگارد ۱۴۰۴' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 2025 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ example: 'EXT-KMC-J7-1404' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  externalCode?: string;
}

export class UpdateModelStatusDto {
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
}

export class UpdateModelPriceDto {
  @ApiProperty({ example: 15000000000, description: 'قیمت صحیح و غیرمنفی بر حسب تومان' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  price: number;
}

export class ExternalTierInputDto {
  @ApiProperty({ example: 24 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  months: number;

  @ApiProperty({ example: 190000000 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  monthlyInstallment: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  secondDownPaymentAfter2Months?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  secondDownPaymentAfter7Months?: number;
}

export class UpsertInstallmentPlanDto {
  @ApiProperty({ example: 3500000000 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  firstDownPayment: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  secondDownPaymentAfter2Months?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  secondDownPaymentAfter7Months?: number;

  @ApiPropertyOptional({ default: 'بدون ضامن' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  guarantorStatus?: string;

  @ApiPropertyOptional({ default: 'تحویل یک‌ساعته' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  deliveryStatus?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [ExternalTierInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExternalTierInputDto)
  tiers: ExternalTierInputDto[];
}

export class BulkSyncItemDto {
  @ApiProperty({ description: 'شناسه اختصاصی externalCode یا slug یا _id' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value).trim())
  identifier: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  externalCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  price?: number;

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

export class BulkCatalogSyncDto {
  @ApiProperty({ type: [BulkSyncItemDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => BulkSyncItemDto)
  items: BulkSyncItemDto[];
}



export class CreateExternalModelDto {
  @ApiProperty({ enum: ['domestic', 'imported'] })
  @IsEnum(['domestic', 'imported'])
  productType: 'domestic' | 'imported';

  @ApiProperty({ example: 'KMC' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value || '').trim())
  brandName: string;

  @ApiProperty({ example: 'J7' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value || '').trim())
  carName: string;

  @ApiProperty({ example: 'KMC J7 اتوماتیک ۱۴۰۴' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value || '').trim())
  title: string;

  @ApiProperty({ example: 2025 })
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number;

  @ApiPropertyOptional({ example: 'CEO-KMC-J7-1404' })
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  externalCode?: string;
}

export class ExternalCategoryDto {
  @ApiProperty({ enum: ['domestic', 'imported'] })
  @IsEnum(['domestic', 'imported'])
  code: 'domestic' | 'imported';

  @ApiProperty({ example: 'خودروهای داخلی' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'khodrohay-dakheli' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}


export class CreateExternalBrandDto {
  @ApiProperty({ example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value || '').trim())
  name: string;

  @ApiProperty({ enum: ['domestic', 'imported'] })
  @IsEnum(['domestic', 'imported'])
  productType: 'domestic' | 'imported';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slug?: string;
}

export class CreateExternalCarDto {
  @ApiProperty({ example: 'Camry' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value || '').trim())
  name: string;

  @ApiProperty({ example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value || '').trim())
  brandName: string;

  @ApiProperty({ enum: ['domestic', 'imported'] })
  @IsEnum(['domestic', 'imported'])
  productType: 'domestic' | 'imported';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slug?: string;
}
