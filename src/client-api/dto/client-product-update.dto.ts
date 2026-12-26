import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InstallmentTierDto } from '../../catalog/dto/upsert-installment-plan.dto';

export class ClientProductItemUpdateDto {
  @ApiProperty({ example: 'IKCO-207-PANORAMA-1404' })
  @IsString()
  @IsNotEmpty()
  externalCode: string;

  @ApiPropertyOptional({ example: 'پژو 207 پانوراما' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 1050000000 })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiPropertyOptional({ example: 1404 })
  @IsOptional()
  @IsNumber()
  year?: number;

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

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  stock?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ example: 1050000000 })
  @IsOptional()
  @IsNumber()
  firstDownPayment?: number;

  @ApiPropertyOptional({ type: [InstallmentTierDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InstallmentTierDto)
  installmentTiers?: InstallmentTierDto[];
}

export class ClientBulkUpdateDto {
  @ApiProperty({ type: [ClientProductItemUpdateDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ClientProductItemUpdateDto)
  items: ClientProductItemUpdateDto[];
}
