import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateContentFaqDto {
  @ApiProperty({ example: 'برای خرید اقساطی خودرو ضامن لازم است؟', maxLength: 500 })
  @IsString() @MinLength(5) @MaxLength(500)
  question: string;

  @ApiProperty({ example: 'خیر؛ پرونده براساس شرایط متقاضی بررسی می‌شود.', maxLength: 5000 })
  @IsString() @MinLength(2) @MaxLength(5000)
  answer: string;

  @ApiPropertyOptional({ enum: ['draft', 'published'], default: 'published' })
  @IsOptional() @IsIn(['draft', 'published'])
  status?: 'draft' | 'published';

  @ApiPropertyOptional({ example: 1, minimum: 0 })
  @IsOptional() @IsInt() @Min(0)
  order?: number;
}

export class UpdateContentQuestionDto {
  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional() @IsString() @MinLength(5) @MaxLength(500)
  question?: string;

  @ApiPropertyOptional({ maxLength: 5000 })
  @IsOptional() @IsString() @MinLength(2) @MaxLength(5000)
  answer?: string;

  @ApiPropertyOptional({ enum: ['pending', 'answered', 'published', 'rejected'] })
  @IsOptional() @IsIn(['pending', 'answered', 'published', 'rejected'])
  status?: 'pending' | 'answered' | 'published' | 'rejected';

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional() @IsInt() @Min(0)
  order?: number;
}
