import { IsString, IsNotEmpty, IsOptional, IsMongoId, IsEnum, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCarDto {
  @ApiProperty()
  @IsMongoId()
  brand: string;

  @ApiPropertyOptional({ enum: ['domestic', 'imported'] })
  @IsOptional()
  @IsEnum(['domestic', 'imported'])
  productType?: 'domestic' | 'imported';

  @ApiProperty({ example: '207' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
