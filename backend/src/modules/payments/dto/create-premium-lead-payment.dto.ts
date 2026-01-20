import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';

export class CreatePremiumLeadPaymentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  masterId: string;

  @ApiProperty({ example: 75, description: 'Amount in MDL (50-100 MDL)' })
  @IsNumber()
  @Min(50)
  @Max(100)
  amount: number;
}
