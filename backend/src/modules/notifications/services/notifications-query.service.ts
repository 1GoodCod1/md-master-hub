import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class NotificationsQueryService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Получить список уведомлений пользователя с пагинацией
     * @param userId ID пользователя
     * @param options Опции пагинации и фильтрации
     */
    async getUserNotifications(userId: string, options: { page: number; limit: number; unreadOnly?: boolean }) {
        const { page, limit, unreadOnly } = options;
        const skip = (page - 1) * limit;

        const where: any = { userId };
        if (unreadOnly) {
            where.readAt = null;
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
        const count = await this.prisma.notification.count({
            where: {
                userId,
                readAt: null,
            },
        });

        return { count };
    }
}
