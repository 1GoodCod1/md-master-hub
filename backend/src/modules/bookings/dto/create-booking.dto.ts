import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  masterId: string;

  @ApiProperty({ example: '2024-01-20T10:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({ example: '2024-01-20T11:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  endTime: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  clientPhone?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  clientName?: string;

  @ApiProperty({
    required: false,
    description:
      'Link booking to a lead (client: own lead; master: any lead of this master)',
  })
  @IsString()
  @IsOptional()
  leadId?: string;
}
