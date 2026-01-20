import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, IsEnum, IsNotEmpty, Matches, IsOptional } from 'class-validator';
import { UserRole } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '+37360000000' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+373|0)\d{8}$/, {
    message: 'Phone number must be in Moldovan format (+373XXXXXXXX or 0XXXXXXXX)',
  })
  phone: string;

  @ApiProperty({ example: 'SecurePass1', description: '8–72 символа, минимум 1 буква и 1 цифра' })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[\x20-\x7E]+$/, {
    message: 'Password must contain at least one letter and one digit',
  })
  password: string;

  @ApiProperty({ enum: UserRole, example: UserRole.MASTER, required: false })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiProperty({ required: false, example: 'John' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ required: false, example: 'Doe' })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ required: false, example: 'Кишинев' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ required: false, example: 'Ремонт техники' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;
}