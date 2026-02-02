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
                const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                const monthStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
                const master = await this.prisma.master.findUnique({
                    where: { id: masterId },
                    select: { userId: true },
                });
                const masterUserId = master?.userId ?? null;
                const viewsWhere = {
                    masterId,
                    action: 'view' as const,
                    ...(masterUserId && {
                        OR: [{ userId: null }, { userId: { not: masterUserId } }],
                    }),
                };

                const [today, weekAgo, monthAgo, viewsToday, viewsThisWeek, viewsThisMonth] = await Promise.all([
                    this.prisma.lead.count({
                        where: { masterId, createdAt: { gte: todayStart } },
                    }),
                    this.prisma.lead.count({
                        where: { masterId, createdAt: { gte: weekStart } },
                    }),
                    this.prisma.lead.count({
                        where: { masterId, createdAt: { gte: monthStart } },
                    }),
                    this.prisma.userActivity.count({
                        where: { ...viewsWhere, createdAt: { gte: todayStart } },
                    }),
                    this.prisma.userActivity.count({
                        where: { ...viewsWhere, createdAt: { gte: weekStart } },
                    }),
                    this.prisma.userActivity.count({
                        where: { ...viewsWhere, createdAt: { gte: monthStart } },
                    }),
                ]);

                return {
                    leadsToday: today,
                    leadsThisWeek: weekAgo,
                    leadsThisMonth: monthAgo,
                    viewsToday,
                    viewsThisWeek,
                    viewsThisMonth,
                };
            },
            this.cache.ttl.masterStats, // 5 minutes
        );
    }
}
