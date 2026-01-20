import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum } from 'class-validator';

export enum ExtraPhotosPackage {
  FIVE = 5,
  TEN = 10,
}

export class CreateExtraPhotosPaymentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  masterId: string;

  @ApiProperty({ enum: ExtraPhotosPackage, example: ExtraPhotosPackage.FIVE })
  @IsEnum(ExtraPhotosPackage)
  @IsNotEmpty()
  package: ExtraPhotosPackage;
}
