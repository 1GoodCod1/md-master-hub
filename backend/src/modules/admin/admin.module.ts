import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from '../../shared/database/prisma.module';
import { RedisModule } from '../../shared/redis/redis.module';
import { CacheModule } from '../../shared/cache/cache.module';
// Специализированные сервисы
import { AdminUsersService } from './services/admin-users.service';
import { AdminMastersService } from './services/admin-masters.service';
import { AdminContentService } from './services/admin-content.service';
import { AdminAnalyticsService } from './services/admin-analytics.service';
import { AdminSystemService } from './services/admin-system.service';

@Module({
  imports: [PrismaModule, RedisModule, CacheModule],
  controllers: [AdminController],
  providers: [
    AdminService,
    // Специализированные сервисы
    AdminUsersService,
    AdminMastersService,
    AdminContentService,
    AdminAnalyticsService,
    AdminSystemService,
  ],
  exports: [AdminService],
})
export class AdminModule { }