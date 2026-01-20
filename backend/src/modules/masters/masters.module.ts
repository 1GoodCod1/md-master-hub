import { Module } from '@nestjs/common';
import { MastersService } from './masters.service';
import { MastersPinsService } from './services/masters-pins.service';
import { MastersController } from './masters.controller';
import { PrismaModule } from '../../shared/database/prisma.module';
import { RedisModule } from '../../shared/redis/redis.module';
import { CacheModule } from '../../shared/cache/cache.module';
import { SearchController } from './search.controller';
import { MastersSearchService } from './services/masters-search.service';
import { MastersSearchSqlService } from './services/masters-search-sql.service';
import { MastersProfileService } from './services/masters-profile.service';
import { MastersPhotosService } from './services/masters-photos.service';
import { MastersStatsService } from './services/masters-stats.service';
import { MastersTariffService } from './services/masters-tariff.service';

@Module({
  imports: [
    PrismaModule,
    RedisModule,
    CacheModule,
  ],
  controllers: [MastersController, SearchController],
  providers: [
    MastersService,
    MastersPinsService,
    MastersSearchService,
    MastersSearchSqlService,
    MastersProfileService,
    MastersPhotosService,
    MastersStatsService,
    MastersTariffService,
  ],
  exports: [MastersService, MastersPinsService],
})
export class MastersModule { }