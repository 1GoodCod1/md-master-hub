import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    Logger,
} from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { CacheService } from '../shared/cache/cache.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { InAppNotificationService } from '../notifications/services/in-app-notification.service';

@Injectable()
export class PromotionsService {
    private readonly logger = new Logger(PromotionsService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
        private readonly notifications: InAppNotificationService,
    ) { }

    /**
     * Создать новую акцию (мастер)
     */
    async create(masterId: string, dto: CreatePromotionDto) {
        const promotion = await this.prisma.promotion.create({
            data: {
                masterId,
                title: dto.title,
                description: dto.description,
                discount: dto.discount,
                validFrom: new Date(dto.validFrom),
                validUntil: new Date(dto.validUntil),
                isActive: dto.isActive ?? true,
            },
            include: {
                master: {
                    select: {
                        user: { select: { firstName: true, lastName: true } },
                        city: { select: { name: true } },
                        category: { select: { name: true } },
                    },
                },
            },
        });

        // Отправить уведомления клиентам (тем кто в избранном или писал)
        // В данном примере: всем кто держит в фаворитах
        const interestedClients = await this.prisma.favorite.findMany({
            where: { masterId },
            select: { userId: true }
        });

        const masterName = promotion.master.user.firstName || 'Мастер';

        // Массовая рассылка (в реальном приложении лучше через очередь Bull)
        for (const fav of interestedClients) {
            await this.notifications.notifyNewPromotion(fav.userId, {
                masterId,
                masterName,
                promotionId: promotion.id,
                discount: promotion.discount
            }).catch(e => this.logger.error(`Failed to notify user ${fav.userId}`, e));
        }

        await this.invalidatePromotionCache();
        return promotion;
    }

    /**
     * Получить акции текущего мастера
     */
    async findMyPromotions(masterId: string) {
        return this.prisma.promotion.findMany({
            where: { masterId },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Обновить акцию
     */
    async update(id: string, masterId: string, dto: UpdatePromotionDto) {
        const promotion = await this.prisma.promotion.findUnique({ where: { id } });
        if (!promotion) throw new NotFoundException('Акция не найдена');
        if (promotion.masterId !== masterId) throw new ForbiddenException('Нет доступа');

        const updated = await this.prisma.promotion.update({
            where: { id },
            data: {
                ...(dto.title !== undefined && { title: dto.title }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.discount !== undefined && { discount: dto.discount }),
                ...(dto.validFrom !== undefined && { validFrom: new Date(dto.validFrom) }),
                ...(dto.validUntil !== undefined && { validUntil: new Date(dto.validUntil) }),
                ...(dto.isActive !== undefined && { isActive: dto.isActive }),
            },
        });

        await this.invalidatePromotionCache();
        return updated;
    }

    /**
     * Удалить акцию
     */
    async remove(id: string, masterId: string) {
        const promotion = await this.prisma.promotion.findUnique({ where: { id } });
        if (!promotion) throw new NotFoundException('Акция не найдена');
        if (promotion.masterId !== masterId) throw new ForbiddenException('Нет доступа');

        await this.prisma.promotion.delete({ where: { id } });
        await this.invalidatePromotionCache();
        return { deleted: true };
    }

    /**
     * Получить все активные акции (публичный эндпоинт для HomePage)
     */
    async findActivePromotions(limit = 10) {
        const cacheKey = `cache:promotions:active:limit:${limit}`;
        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const now = new Date();
                return this.prisma.promotion.findMany({
                    where: {
                        isActive: true,
                        validFrom: { lte: now },
                        validUntil: { gte: now },
                    },
                    include: {
                        master: {
                            select: {
                                id: true,
                                slug: true,
                                rating: true,
                                totalReviews: true,
                                avatarFileId: true,
                                user: { select: { firstName: true, lastName: true } },
                                city: { select: { name: true } },
                                category: { select: { name: true } },
                                photos: {
                                    select: { file: { select: { path: true } } },
                                    take: 1,
                                    orderBy: { order: 'asc' },
                                },
                            },
                        },
                    },
                    orderBy: { discount: 'desc' },
                    take: limit,
                });
            },
            300, // 5 min TTL
        );
    }

    /**
     * Получить активную акцию для мастера (используется на карточке мастера)
     */
    async findActivePromotionForMaster(masterId: string) {
        const now = new Date();
        return this.prisma.promotion.findFirst({
            where: {
                masterId,
                isActive: true,
                validFrom: { lte: now },
                validUntil: { gte: now },
            },
            orderBy: { discount: 'desc' },
        });
    }

    private async invalidatePromotionCache() {
        await this.cache.invalidate('cache:promotions:*');
    }
}
