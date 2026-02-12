import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import type {
  NotificationCategory,
  NotificationType,
  Prisma,
} from '@prisma/client';

@Injectable()
export class NotificationsQueryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Получить список уведомлений пользователя с пагинацией
   * @param userId ID пользователя
   * @param options Опции пагинации и фильтрации
   */
  async getUserNotifications(
    userId: string,
    options: {
      page: number;
      limit: number;
      unreadOnly?: boolean;
      category?: NotificationCategory;
      type?: NotificationType;
    },
  ) {
    const { page, limit, unreadOnly, category, type } = options;
    const skip = (page - 1) * limit;

    const where: Prisma.NotificationWhereInput = { userId };
    if (unreadOnly) {
      where.readAt = null;
    }
    if (category) {
      where.category = category;
    }
    if (type) {
      where.type = type;
    }

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where }),
    ]);

    return {
      data: notifications,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Получить количество непрочитанных уведомлений
   * @param userId ID пользователя
   */
  async getUnreadCount(userId: string) {
    const [total, byCategory] = await Promise.all([
      this.prisma.notification.count({
        where: { userId, readAt: null },
      }),
      this.prisma.$queryRaw<Array<{ category: string; count: bigint }>>`
        SELECT category, COUNT(*) as count
        FROM notifications
        WHERE "userId" = ${userId} AND "readAt" IS NULL AND category IS NOT NULL
        GROUP BY category
      `,
    ]);

    const categoryCounts: Record<string, number> = {};
    for (const row of byCategory) {
      if (row.category) {
        categoryCounts[row.category] = Number(row.count);
      }
    }

    return { count: total, byCategory: categoryCounts };
  }
}
