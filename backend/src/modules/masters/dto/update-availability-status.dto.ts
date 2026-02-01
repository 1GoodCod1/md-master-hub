import { IsString, IsInt, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAvailabilityStatusDto {
  @ApiProperty({ 
    description: 'Availability status', 
    enum: ['AVAILABLE', 'BUSY', 'OFFLINE'],
    example: 'AVAILABLE' 
  })
  @IsString()
  availabilityStatus: 'AVAILABLE' | 'BUSY' | 'OFFLINE';

  @ApiPropertyOptional({ 
    description: 'Maximum active leads allowed (1-50)', 
    example: 5,
    minimum: 1,
    maximum: 50
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  maxActiveLeads?: number;
}
