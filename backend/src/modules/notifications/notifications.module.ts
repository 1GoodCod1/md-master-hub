import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
import { SmsProcessor } from './proccessor/sms.processor';
import { TelegramProcessor } from './proccessor/telegram.processor';
import { NotificationsController } from './notifications.controller';
import { PrismaModule } from '../../shared/database/prisma.module';
import { RedisModule } from '../../shared/redis/redis.module';

// Специализированные сервисы
import { NotificationsQueryService } from './services/notifications-query.service';
import { NotificationsActionService } from './services/notifications-action.service';
import { NotificationsSenderService } from './services/notifications-sender.service';

@Module({
  imports: [
    BullModule.registerQueueAsync(
      {
        name: 'sms',
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          redis: {
            host: configService.get('redis.host'),
            port: configService.get('redis.port'),
            password: configService.get('redis.password'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'telegram',
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          redis: {
            host: configService.get('redis.host'),
            port: configService.get('redis.port'),
            password: configService.get('redis.password'),
          },
        }),
        inject: [ConfigService],
      },
    ),
    ConfigModule,
    PrismaModule,
    RedisModule,
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    NotificationsQueryService,
    NotificationsActionService,
    NotificationsSenderService,
    SmsProcessor,
    TelegramProcessor,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule { }