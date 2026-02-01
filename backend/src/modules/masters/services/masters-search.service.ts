import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';
import { SearchMastersDto } from '../dto/search-masters.dto';
import { sanitizePublicMaster, getEffectiveTariff } from '../../../common/helpers/plans';
import { MastersSearchSqlService } from './masters-search-sql.service';

@Injectable()
export class MastersSearchService {
    private readonly logger = new Logger(MastersSearchService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
        private readonly sqlService: MastersSearchSqlService,
    ) { }

    private static isUuid(s: string): boolean {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
    }

    async findAll(searchDto: SearchMastersDto) {
        const {
            categoryId: rawCategoryId,
            cityId: rawCityId,
            tariffType,
            isFeatured,
            minRating,
            search,
            page = 1,
            limit = 20,
            sortBy = 'rating',
            sortOrder = 'desc',
        } = searchDto;

        // Резолв slug → id (как при регистрации), чтобы фронт мог слать slug в URL
        let categoryId: string | undefined = rawCategoryId;
        let cityId: string | undefined = rawCityId;
        if (rawCategoryId && !MastersSearchService.isUuid(rawCategoryId)) {
            const cat = await this.prisma.category.findFirst({
                where: { slug: { equals: rawCategoryId, mode: 'insensitive' }, isActive: true },
                select: { id: true },
            });
            categoryId = cat?.id;
        }
        if (rawCityId && !MastersSearchService.isUuid(rawCityId)) {
            const city = await this.prisma.city.findFirst({
                where: { slug: { equals: rawCityId, mode: 'insensitive' }, isActive: true },
                select: { id: true },
            });
            cityId = city?.id;
        }

        // Строим ключ кеша
        const cacheKey = this.cache.keys.searchMasters({
            categoryId: categoryId || null,
            cityId: cityId || null,
            page,
            limit,
            sortBy,
            sortOrder,
            search: search || null,
            tariffType: tariffType || null,
            minRating: minRating || null,
            isFeatured: isFeatured !== undefined ? isFeatured : null,
        });

        // Пытаемся получить из кеша
        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const take = Math.min(100, Math.max(1, Number(limit) || 20));
                const skip = (Math.max(1, Number(page) || 1) - 1) * take;
                const now = new Date();

                // Prisma where для total
                const where: any = { user: { isBanned: false } };
                if (categoryId) where.categoryId = categoryId;
                if (cityId) where.cityId = cityId;
                if (isFeatured !== undefined) where.isFeatured = isFeatured;
                if (minRating !== undefined) where.rating = { gte: Number(minRating) };

                // Поиск по имени и описанию
                if (search && search.trim()) {
                    const searchTerm = search.trim();
                    where.OR = [
                        { firstName: { contains: searchTerm, mode: 'insensitive' } },
                        { lastName: { contains: searchTerm, mode: 'insensitive' } },
                        { description: { contains: searchTerm, mode: 'insensitive' } },
                        { slug: { contains: searchTerm, mode: 'insensitive' } },
                    ];
                }

                if (tariffType) {
                    where.tariffType = tariffType;
                    if (tariffType !== 'BASIC') where.tariffExpiresAt = { gt: now };
                }

                const total = await this.prisma.master.count({ where });

                // ✅ Используем специализированный SQL сервис для ранжирования
                const ids = await this.sqlService.getRankedMasterIds({
                    categoryId,
                    cityId,
                    tariffType: tariffType as any,
                    isFeatured,
                    minRating: minRating as any,
                    search,
                    skip,
                    take,
                    sortBy,
                    sortOrder,
                });

                if (!ids.length) {
                    return { items: [], meta: { total, page, limit: take, totalPages: Math.ceil(total / take) } };
                }

                const masters = await this.prisma.master.findMany({
                    where: { id: { in: ids } },
                    include: {
                        avatarFile: true,
                        category: true,
                        city: true,
                        user: { select: { email: true, phone: true, isVerified: true } },
                        _count: { select: { reviews: { where: { status: 'VISIBLE' } } } },
                    },
                });

                const byId = new Map(masters.map((m) => [m.id, m]));
                const ordered = ids.map((id) => byId.get(id)).filter(Boolean) as any[];

                const sanitized = ordered.map((m) => sanitizePublicMaster(m));

                return {
                    items: sanitized.map((m) => {
                        const eff = getEffectiveTariff(m);
                        return {
                            ...m,
                            effectiveTariffType: eff,
                            tariffType: eff,
                            avatarUrl: m.avatarFile?.path ?? null,
                        };
                    }),
                    meta: { total, page, limit: take, totalPages: Math.ceil(total / take) },
                };
            },
            this.cache.ttl.search, // 5 минут
        );
    }

    async getSearchFilters() {
        const cacheKey = this.cache.keys.searchFilters();

        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const [categories, cities, tariffStats, ratingStats] = await Promise.all([
                    this.prisma.category.findMany({
                        where: { isActive: true },
                        include: {
                            _count: {
                                select: { masters: true },
                            },
                        },
                        orderBy: { sortOrder: 'asc' },
                    }),
                    this.prisma.city.findMany({
                        where: { isActive: true },
                        include: {
                            _count: {
                                select: { masters: true },
                            },
                        },
                        orderBy: { name: 'asc' },
                    }),
                    this.prisma.master.groupBy({
                        by: ['tariffType'],
                        _count: true,
                        where: {
                            user: {
                                isBanned: false,
                                isVerified: true,
                            },
                        },
                    }),
                    this.prisma.master.aggregate({
                        where: {
                            user: {
                                isBanned: false,
                                isVerified: true,
                            },
                        },
                        _min: { rating: true },
                        _max: { rating: true },
                        _avg: { rating: true },
                    }),
                ]);

                return {
                    categories: categories.map(cat => ({
                        id: cat.id,
                        slug: cat.slug,
                        name: cat.name,
                        value: cat.slug,
                        count: cat._count.masters,
                        icon: cat.icon,
                    })),
                    cities: cities.map(city => ({
                        id: city.id,
                        slug: city.slug,
                        name: city.name,
                        value: city.slug,
                        count: city._count.masters,
                    })),
                    tariffTypes: tariffStats.map(stat => ({
                        type: stat.tariffType,
                        count: stat._count,
                    })),
                    ratingRange: {
                        min: ratingStats._min.rating || 0,
                        max: ratingStats._max.rating || 5,
                        avg: ratingStats._avg.rating || 0,
                    },
                    experienceRange: {
                        min: 0,
                        max: 50, // Максимальный опыт лет
                    },
                };
            },
            this.cache.ttl.searchFilters, // 1 hour
        );
    }

    async getPopularMasters(limit: number = 10) {
        const cacheKey = this.cache.keys.popularMasters(limit);
        try {
            return await this.cache.getOrSet(
                cacheKey,
                async () => {
                    const masters = await this.prisma.master.findMany({
                        where: {
                            user: {
                                isBanned: false,
                            },
                            isFeatured: true,
                        },
                        include: {
                            user: { select: { isVerified: true } },
                            avatarFile: true,
                            category: true,
                            city: true,
                            _count: {
                                select: {
                                    reviews: {
                                        where: { status: 'VISIBLE' },
                                    },
                                },
                            },
                        },
                        orderBy: [
                            { tariffType: 'desc' }, // PREMIUM > VIP > BASIC
                            { rating: 'desc' },
                            { leadsCount: 'desc' },
                        ],
                        take: limit,
                    });

                    return masters.map((m) => sanitizePublicMaster(m));
                },
                this.cache.ttl.popularMasters, // 10 minutes
            );
        } catch (error) {
            this.logger.warn(`getPopularMasters failed, returning []: ${error instanceof Error ? error.message : error}`);
            return [];
        }
    }

    async getNewMasters(limit: number = 10) {
        const cacheKey = this.cache.keys.newMasters(limit);
        try {
            return await this.cache.getOrSet(
                cacheKey,
                async () => {
                    const masters = await this.prisma.master.findMany({
                        where: {
                            user: {
                                isBanned: false,
                            },
                        },
                        include: {
                            user: { select: { isVerified: true } },
                            avatarFile: true,
                            category: true,
                            city: true,
                        },
                        orderBy: { createdAt: 'desc' },
                        take: limit,
                    });

                    return masters.map((m) => sanitizePublicMaster(m));
                },
                this.cache.ttl.newMasters, // 5 minutes
            );
        } catch (error) {
            this.logger.warn(`getNewMasters failed, returning []: ${error instanceof Error ? error.message : error}`);
            return [];
        }
    }
}
