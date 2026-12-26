import { Type } from 'class-transformer';
import { IsArray, IsIn, IsOptional, IsString, MaxLength, MinLength, ValidateNested, IsNumber, Min } from 'class-validator';
export class ContentStepDto {
  @IsString() @MinLength(2) @MaxLength(160) title: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsOptional() @IsNumber() @Min(0) order?: number;
}

export class UpsertContentDto {
  @IsIn(['article','news','page']) type: 'article'|'news'|'page';
  @IsString() @MinLength(2) @MaxLength(180) title: string;
  @IsString() @MinLength(2) @MaxLength(200) slug: string;
  @IsOptional() @IsString() excerpt?: string;
  @IsOptional() @IsString() body?: string;
  @IsOptional() @IsString() image?: string;
  @IsOptional() @IsString() @MaxLength(1000) link?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ContentStepDto) steps?: ContentStepDto[];
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsIn(['draft','published']) status?: 'draft'|'published';
  @IsOptional() @IsString() metaTitle?: string;
  @IsOptional() @IsString() metaDescription?: string;
  @IsOptional() @IsString() canonicalUrl?: string;
  @IsOptional() @IsArray() keywords?: string[];
}
