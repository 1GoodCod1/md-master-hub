import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreatePinPaymentDto {
  @ApiProperty({ required: false, description: 'Category ID to pin in' })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({ required: false, description: 'City ID to pin in' })
  @IsString()
  @IsOptional()
  cityId?: string;

  @ApiProperty({ description: 'Duration in days (minimum 30 days for monthly subscription)', default: 30 })
  @IsNumber()
  @Min(30)
  days: number = 30;
}
