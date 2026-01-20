import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service';
import { PrismaModule } from '../../shared/database/prisma.module';
import { RedisModule } from '../../shared/redis/redis.module';
import { NotificationsModule } from '../notifications/notifications.module';

// Специализированные сервисы
import { TasksTariffService } from './services/tasks-tariff.service';
import { TasksAnalyticsService } from './services/tasks-analytics.service';
import { TasksMaintenanceService } from './services/tasks-maintenance.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    RedisModule,
    NotificationsModule,
  ],
  providers: [
    TasksService,
    TasksTariffService,
    TasksAnalyticsService,
    TasksMaintenanceService,
  ],
  exports: [TasksService],
})
export class TasksModule { }