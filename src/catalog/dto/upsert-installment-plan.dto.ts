import {
  IsMongoId,
  IsNumber,
  IsArray,
  ValidateNested,
  IsOptional,
  IsString,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InstallmentTierDto {
  @ApiProperty({ example: 12 })
  @IsNumber()
  months: number;

  @ApiProperty({ example: 149140000 })
  @IsNumber()
  monthlyInstallment: number;

  @ApiPropertyOptional({ example: 144900000 })
  @IsOptional()
  @IsNumber()
  secondDownPaymentAfter2Months?: number;

  @ApiPropertyOptional({ example: 144900000 })
  @IsOptional()
  @IsNumber()
  secondDownPaymentAfter7Months?: number;
}

export class UpsertInstallmentPlanDto {
  @ApiProperty()
  @IsMongoId()
  carModel: string;

  @ApiProperty({ example: 1012000000 })
  @IsNumber()
  firstDownPayment: number;

  @ApiPropertyOptional({ example: 'بدون ضامن' })
  @IsOptional()
  @IsString()
  guarantorStatus?: string;

  @ApiPropertyOptional({ example: 'تحویل یک‌ساعته' })
  @IsOptional()
  @IsString()
  deliveryStatus?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [InstallmentTierDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InstallmentTierDto)
  tiers: InstallmentTierDto[];
}
