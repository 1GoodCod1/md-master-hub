import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';
import { sanitizePublicMaster } from '../../../common/helpers/plans';

@Injectable()
export class MastersProfileService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    async findOne(
        idOrSlug: string,
        incrementViews = false,
        userId?: string,
        sessionId?: string,
        ipAddress?: string,
        userAgent?: string,
        categoryId?: string,
        cityId?: string,
        onViewIncrement?: (masterId: string, userId?: string, sessionId?: string, ipAddress?: string, userAgent?: string, categoryId?: string, cityId?: string) => Promise<void>,
    ) {
        // Строим ключ кеша
        const cacheKey = this.cache.keys.masterFull(idOrSlug);

        // Пытаемся получить из кеша
        const cachedResult = await this.cache.get(cacheKey);
        if (cachedResult) {
            // Если есть кеш, инкрементируем просмотры асинхронно (не блокируем ответ)
            if (incrementViews && onViewIncrement) {
                onViewIncrement(cachedResult.id, userId, sessionId, ipAddress, userAgent, cachedResult.categoryId, cachedResult.cityId)
                    .catch(err => console.error('Failed to increment views', err));
            }
            return cachedResult;
        }

        // Если нет в кеше, получаем из БД
        let master = await this.prisma.master.findUnique({
            where: { slug: idOrSlug } as any,
            include: {
                avatarFile: true,
                photos: {
                    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
                    take: 15,
                    include: {
                        file: { select: { id: true, path: true, mimetype: true, size: true, filename: true, createdAt: true } },
                    },
                },
                category: true,
                city: true,
                reviews: {
                    where: { status: 'VISIBLE' },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
                user: {
                    select: {
                        email: true,
                        phone: true,
                        isVerified: true,
                    },
                },
                _count: {
                    select: {
                        reviews: {
                            where: { status: 'VISIBLE' },
                        },
                        leads: true,
                    },
                },
            },
        });

        // Если не найдено по slug, пробуем по id
        if (!master) {
            master = await this.prisma.master.findUnique({
                where: { id: idOrSlug },
                include: {
                    avatarFile: true,
                    photos: {
                        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
                        take: 15,
                        include: {
                            file: { select: { id: true, path: true, mimetype: true, size: true, filename: true, createdAt: true } },
                        },
                    },
                    category: true,
                    city: true,
                    reviews: {
                        where: { status: 'VISIBLE' },
                        orderBy: { createdAt: 'desc' },
                        take: 10,
                    },
                    user: {
                        select: {
                            email: true,
                            phone: true,
                            isVerified: true,
                        },
                    },
                    _count: {
                        select: {
                            reviews: {
                                where: { status: 'VISIBLE' },
                            },
                            leads: true,
                        },
                    },
                },
            });
        }

        if (!master) {
            throw new NotFoundException('Master not found');
        }

        const sanitized = sanitizePublicMaster(master);
        const result = {
            ...sanitized,
            avatarUrl: sanitized.avatarFile?.path ?? null,
            photos: (sanitized.photos ?? []).map((p) => p.file),
        };

        // Сохраняем в кеш (используем оба ключа: по id и по slug если они разные)
        await this.cache.set(cacheKey, result, this.cache.ttl.masterProfile);
        if (master.slug && master.slug !== idOrSlug) {
            await this.cache.set(this.cache.keys.masterFull(master.id), result, this.cache.ttl.masterProfile);
        }
        if (master.slug && idOrSlug !== master.slug) {
            await this.cache.set(this.cache.keys.masterFull(master.slug), result, this.cache.ttl.masterProfile);
        }

        if (incrementViews && onViewIncrement) {
            // Обновляем счетчик просмотров асинхронно
            onViewIncrement(master.id, userId, sessionId, ipAddress, userAgent, master.categoryId, master.cityId)
                .catch(err => console.error('Failed to increment views', err));
        }

        return result;
    }

    async getProfile(userId: string) {
        const master = await this.prisma.master.findUnique({
            where: { userId },
            include: {
                category: true,
                city: true,
                payments: {
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
                analytics: {
                    orderBy: { date: 'desc' },
                    take: 7,
                },
            },
        });

        if (!master) {
            throw new NotFoundException('Master profile not found');
        }

        return master;
    }

    async updateProfile(userId: string, updateDto: any) {
        const master = await this.prisma.master.findUnique({ where: { userId } });
        if (!master) throw new NotFoundException('Master not found');

        const oldSlug = master.slug;

        // Если обновляется имя, генерируем новый slug
        if (updateDto.firstName || updateDto.lastName) {
            const { generateUniqueSlugWithDb } = await import('../../shared/utils/slug.js');
            const newFirstName = updateDto.firstName ?? master.firstName;
            const newLastName = updateDto.lastName ?? master.lastName;
            const fullName = `${newFirstName} ${newLastName}`.trim();

            updateDto.slug = await generateUniqueSlugWithDb(fullName, async (prefix) => {
                const rows = await this.prisma.master.findMany({
                    where: { slug: { startsWith: prefix }, id: { not: master.id } },
                    select: { slug: true },
                });
                return rows.map((m) => m.slug).filter((s): s is string => s != null);
            });
        }

        // Устанавливаем profileLastEditedAt при редактировании профиля через форму
        // Это поле обновляется только при явном редактировании профиля, а не при автоматических обновлениях
        updateDto.profileLastEditedAt = new Date();

        const updated = await this.prisma.master.update({
            where: { userId },
            data: updateDto,
        });

        // Инвалидируем кеш
        await this.invalidateMasterCache(master.id, oldSlug, updated.slug);

        return updated;
    }

    async invalidateMasterCache(masterId: string, oldSlug?: string | null, newSlug?: string | null) {
        // Инвалидируем профиль мастера
        await this.cache.del(this.cache.keys.masterFull(masterId));
        if (oldSlug) await this.cache.del(this.cache.keys.masterFull(oldSlug));
        if (newSlug && newSlug !== oldSlug) await this.cache.del(this.cache.keys.masterFull(newSlug));

        // Инвалидируем статистику
        await this.cache.del(this.cache.keys.masterStats(masterId));

        // Инвалидируем все кеши мастера
        await this.cache.invalidate(`cache:master:${masterId}:*`);

        // Инвалидируем поиск, топ, популярных и новых мастеров (так как данные изменились)
        await this.cache.invalidate('cache:search:masters:*');
        await this.cache.invalidate('cache:masters:top:*');
        await this.cache.invalidate('cache:masters:popular:*');
        await this.cache.invalidate('cache:masters:new:*');
        // Инвалидируем фильтры поиска (так как количество мастеров может измениться)
        await this.cache.del(this.cache.keys.searchFilters());
    }
}
