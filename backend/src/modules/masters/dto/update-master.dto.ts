import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches } from 'class-validator';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { CreateMasterDto } from './create-master.dto';

class TelegramChatIdDto {
  @ApiProperty({
    required: false,
    description: 'Telegram chat_id для уведомлений о заявках',
  })
  @IsOptional()
  @IsString()
  @Matches(/^-?\d+$/, {
    message: 'telegramChatId must be a numeric string (e.g. from @userinfobot)',
  })
  telegramChatId?: string;
}

export class UpdateMasterDto extends IntersectionType(
  PartialType(CreateMasterDto),
  TelegramChatIdDto,
) {}
