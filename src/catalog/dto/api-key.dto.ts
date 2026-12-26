import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  IsIn,
  MinLength,
} from 'class-validator';

export class CreateApiKeyDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsIn([
    'catalog:read', 'catalog:write',
    'pricing:read', 'pricing:write',
    '*',
  ], { each: true })
  scopes?: string[];

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class ToggleApiKeyDto {
  @IsBoolean()
  isActive: boolean;
}