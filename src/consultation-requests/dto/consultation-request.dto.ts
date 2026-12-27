import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ConsultationRequestStatus } from '../schemas/consultation-request.schema';

const normalizePhone = ({ value }: { value: unknown }) => {
  const raw = String(value ?? '')
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
  const digits = raw.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+98')) return `0${digits.slice(3)}`;
  if (digits.startsWith('0098')) return `0${digits.slice(4)}`;
  if (/^9\d{9}$/.test(digits)) return `0${digits}`;
  return digits;
};

export class CreateConsultationRequestDto {
  @ApiProperty({ example: 'علی رضایی' })
  @Transform(({ value }) => String(value ?? '').trim().replace(/\s+/g, ' '))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName: string;

  @ApiProperty({ example: 'KMC K7' })
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  requestedCar: string;

  @ApiProperty({ example: '09123456789' })
  @Transform(normalizePhone)
  @IsString()
  @Matches(/^09\d{9}$/, { message: 'شماره موبایل باید معتبر و ۱۱ رقمی باشد' })
  phone: string;
}

export class ListConsultationRequestsDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ enum: ConsultationRequestStatus })
  @IsOptional()
  @IsEnum(ConsultationRequestStatus)
  status?: ConsultationRequestStatus;

  @ApiPropertyOptional({ example: 'KMC' })
  @IsOptional()
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ example: 'KMC K7' })
  @IsOptional()
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  @MaxLength(160)
  requestedCar?: string;

  @ApiPropertyOptional({ example: '0912' })
  @IsOptional()
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: '2026-01-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.999Z' })
  @IsOptional()
  @IsDateString()
  to?: string;
}

export class UpdateConsultationFollowUpDto {
  @ApiProperty({ enum: ConsultationRequestStatus })
  @IsEnum(ConsultationRequestStatus)
  status: ConsultationRequestStatus;

  @ApiPropertyOptional({ example: 'با مشتری تماس گرفته شد؛ منتظر ارسال مدارک است.' })
  @IsOptional()
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  @MaxLength(2000)
  note?: string;

}
