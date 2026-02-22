import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { LeadStatus, ReviewStatus } from '../../../common/constants';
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
        const where: Prisma.ReviewWhereInput = { masterId };
        if (status) where.status = status as ReviewStatus;

        return this.prisma.review.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          include: {
            master: {
              select: { user: { select: { firstName: true, lastName: true } } },
            },
            client: { select: { firstName: true, lastName: true } },
            reviewCriteria: true,
            reviewFiles: {
              include: {
                file: {
                  select: {
                    id: true,
                    path: true,
                    mimetype: true,
                    filename: true,
                  },
                },
              },
            },
            replies: true,
            votes: true,
            _count: {
              select: { votes: true },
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
    const cacheKey = this.cache.buildKey([
      'cache',
      'master',
      masterId,
      'reviews',
      'stats',
    ]);

    return this.cache.getOrSet(
      cacheKey,
      async () => {
        const [total, visible, pending, hidden, reported] = await Promise.all([
          this.prisma.review.count({ where: { masterId } }),
          this.prisma.review.count({
            where: { masterId, status: ReviewStatus.VISIBLE },
          }),
          this.prisma.review.count({
            where: { masterId, status: ReviewStatus.PENDING },
          }),
          this.prisma.review.count({
            where: { masterId, status: ReviewStatus.HIDDEN },
          }),
          this.prisma.review.count({
            where: { masterId, status: ReviewStatus.REPORTED },
          }),
        ]);

        const ratingStats = await this.prisma.review.groupBy({
          by: ['rating'],
          where: { masterId, status: ReviewStatus.VISIBLE },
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
      where: { masterId, clientId, status: LeadStatus.CLOSED },
    });
    if (!closedLead) return { canCreate: false, noClosedLead: true };

    return { canCreate: true };
  }
}
