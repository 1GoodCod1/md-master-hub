import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';

@Injectable()
export class MastersStatsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    async getStats(masterId: string) {
        const cacheKey = this.cache.keys.masterStats(masterId);

        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const todayStart = new Date(new Date().setHours(0, 0, 0, 0));

                const [today, weekAgo, monthAgo, viewsToday] = await Promise.all([
                    this.prisma.lead.count({
                        where: {
                            masterId,
                            createdAt: {
                                gte: todayStart,
                            },
                        },
                    }),
                    this.prisma.lead.count({
                        where: {
                            masterId,
                            createdAt: {
                                gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                            },
                        },
                    }),
                    this.prisma.lead.count({
                        where: {
                            masterId,
                            createdAt: {
                                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                            },
                        },
                    }),
                    // Get today's profile views from UserActivity (real-time)
                    this.prisma.userActivity.count({
                        where: {
                            masterId,
                            action: 'view',
                            createdAt: {
                                gte: todayStart,
                            },
                        },
                    }),
                ]);

                return {
                    leadsToday: today,
                    leadsThisWeek: weekAgo,
                    leadsThisMonth: monthAgo,
                    viewsToday: viewsToday,
                };
            },
            this.cache.ttl.masterStats, // 5 minutes
        );
    }
}
