import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, Matches, MaxLength, IsArray, ArrayMaxSize } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateLeadDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  masterId: string;

  @ApiProperty({ example: '+37360000000' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+373|0)\d{8}$/, { message: 'Phone number must be in Moldovan format (+373XXXXXXXX or 0XXXXXXXX)' })
  clientPhone: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  clientName?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  message: string;

  @ApiProperty({ required: false, type: [String], maxItems: 10 })
  @IsArray()
  @ArrayMaxSize(10)
  @IsOptional()
  fileIds?: string[];

  @ApiProperty({ required: false, description: 'Premium lead payment session ID' })
  @IsString()
  @IsOptional()
  premiumPaymentSessionId?: string;

  @ApiProperty({ required: false, description: 'reCAPTCHA token for bot protection' })
  @IsString()
  @IsOptional()
  recaptchaToken?: string;
}