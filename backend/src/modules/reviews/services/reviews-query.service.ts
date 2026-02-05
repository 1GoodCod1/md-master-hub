import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';

@Injectable()
export class ReviewsQueryService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    /**
     * Получить список отзывов для конкретного мастера
     * @param masterId ID мастера
     * @param status Фильтр по статусу (VISIBLE, PENDING и др.)
     */
    async findAllForMaster(masterId: string, status?: string) {
        const cacheKey = this.cache.keys.masterReviews(masterId, 0, 0, status);

        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const where: any = { masterId };
                if (status) where.status = status;

                return this.prisma.review.findMany({
                    where,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        master: { select: { firstName: true, lastName: true } },
                        client: { select: { firstName: true, lastName: true } },
                        reviewCriteria: true,
                        reviewFiles: {
                            include: {
                                file: { select: { id: true, path: true, mimetype: true, filename: true } },
                            },
                        },
                    },
                });
            },
            this.cache.ttl.reviews,
        );
    }

    /**
     * Получить расширенную статистику по отзывам и оценкам мастера
     * @param masterId ID мастера
     */
    async getStats(masterId: string) {
        const cacheKey = this.cache.buildKey(['cache', 'master', masterId, 'reviews', 'stats']);

        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const [total, visible, pending, hidden, reported] = await Promise.all([
                    this.prisma.review.count({ where: { masterId } }),
                    this.prisma.review.count({ where: { masterId, status: 'VISIBLE' } }),
                    this.prisma.review.count({ where: { masterId, status: 'PENDING' } }),
                    this.prisma.review.count({ where: { masterId, status: 'HIDDEN' } }),
                    this.prisma.review.count({ where: { masterId, status: 'REPORTED' } }),
                ]);

                const ratingStats = await this.prisma.review.groupBy({
                    by: ['rating'],
                    where: { masterId, status: 'VISIBLE' },
                    _count: true,
                });

                return {
                    total,
                    byStatus: { visible, pending, hidden, reported },
                    ratingDistribution: ratingStats.reduce((acc, curr) => {
                        acc[curr.rating] = curr._count;
                        return acc;
                    }, {}),
                };
            },
            this.cache.ttl.reviews,
        );
    }

    /**
     * Проверить, может ли клиент оставить отзыв (наличие закрытого заказа и отсутствие старого отзыва)
     * @param masterId ID мастера
     * @param clientId ID клиента
     */
    async canCreateReview(masterId: string, clientId: string) {
        const existing = await this.prisma.review.findFirst({
            where: { masterId, clientId },
        });
        if (existing) return { canCreate: false, alreadyReviewed: true };

        const closedLead = await this.prisma.lead.findFirst({
            where: { masterId, clientId, status: 'CLOSED' },
        });
        if (!closedLead) return { canCreate: false, noClosedLead: true };

        return { canCreate: true };
    }
}
