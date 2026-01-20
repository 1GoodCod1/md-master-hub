import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { CacheService } from '../../../shared/cache/cache.service';
import { SearchMastersDto } from '../dto/search-masters.dto';
import { sanitizePublicMaster, getEffectiveTariff } from '../../../common/helpers/plans';

@Injectable()
export class MastersSearchService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    async findAll(searchDto: SearchMastersDto) {
        const {
            categoryId,
            cityId,
            tariffType,
            isFeatured,
            minRating,
            search,
            page = 1,
            limit = 20,
            sortBy = 'rating',
            sortOrder = 'desc',
        } = searchDto;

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

                // ✅ ids уже отсортированы по тарифу ДО пагинации
                const ids = await this.getRankedMasterIds({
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
                        user: { select: { email: true, phone: true } },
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
                        name: cat.name,
                        count: cat._count.masters,
                        icon: cat.icon,
                    })),
                    cities: cities.map(city => ({
                        id: city.id,
                        name: city.name,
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

        return this.cache.getOrSet(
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
    }

    async getNewMasters(limit: number = 10) {
        const cacheKey = this.cache.keys.newMasters(limit);

        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const masters = await this.prisma.master.findMany({
                    where: {
                        user: {
                            isBanned: false,
                        },
                    },
                    include: {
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
    }

    private buildPinRankSql(now: Date, categoryId?: string, cityId?: string) {
        // Закрепленные мастера получают максимальный приоритет (1000)
        // Это гарантирует, что они будут в топ-3
        return Prisma.sql`
      CASE
        WHEN mp."id" IS NOT NULL THEN 1000.0
        ELSE 0.0
      END
    `;
    }

    private buildTariffRankSql(now: Date) {
        // Auto-boost для PREMIUM тарифа: учитываем активность (leads, views, reviews за последние 7 дней)
        // Более активные мастера получают выше позиции в поиске
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        return Prisma.sql`
      CASE
        WHEN m."tariffType" = 'PREMIUM' AND m."tariffExpiresAt" IS NOT NULL AND m."tariffExpiresAt" > ${now} 
          THEN 3.0 + LEAST(
            COALESCE((
              SELECT COUNT(*)::float * 0.3 
              FROM "leads" l 
              WHERE l."masterId" = m."id" 
              AND l."createdAt" > ${sevenDaysAgo}
            ), 0) +
            COALESCE((
              SELECT COUNT(*)::float * 0.2 
              FROM "reviews" r 
              WHERE r."masterId" = m."id" 
              AND r."createdAt" > ${sevenDaysAgo}
            ), 0) +
            LEAST(COALESCE(m."views", 0)::float / 100.0, 1.0) * 0.1,
            2.0
          )
        WHEN m."tariffType" = 'VIP'   AND m."tariffExpiresAt" IS NOT NULL AND m."tariffExpiresAt" > ${now} THEN 2.0
        ELSE 1.0
      END
    `;
    }

    private buildSortSql(sortBy: string, sortOrder: string) {
        const sortMap: Record<string, Prisma.Sql> = {
            rating: Prisma.sql`m."rating"`,
            reviews: Prisma.sql`m."totalReviews"`,
            experience: Prisma.sql`m."experienceYears"`,
            leads: Prisma.sql`m."leadsCount"`,
            views: Prisma.sql`m."views"`,
            createdAt: Prisma.sql`m."createdAt"`,
        };

        const sortField = sortMap[sortBy] || sortMap.rating;
        const direction = sortOrder === 'asc' ? Prisma.sql`ASC` : Prisma.sql`DESC`;

        return Prisma.sql`${sortField} ${direction}`;
    }

    async getRankedMasterIds(params: {
        categoryId?: string;
        cityId?: string;
        tariffType?: 'BASIC' | 'VIP' | 'PREMIUM';
        isFeatured?: boolean;
        minRating?: number;
        search?: string;
        skip: number;
        take: number;
        sortBy: string;
        sortOrder: string;
    }) {
        const {
            categoryId,
            cityId,
            tariffType,
            isFeatured,
            minRating,
            search,
            skip,
            take,
            sortBy,
            sortOrder,
        } = params;

        const now = new Date();

        // Базовые условия фильтрации
        const whereClauses: Prisma.Sql[] = [Prisma.sql`u."isBanned" = false`];

        if (categoryId) whereClauses.push(Prisma.sql`m."categoryId" = ${categoryId}`);
        if (cityId) whereClauses.push(Prisma.sql`m."cityId" = ${cityId}`);
        if (isFeatured !== undefined) whereClauses.push(Prisma.sql`m."isFeatured" = ${isFeatured}`);
        if (minRating !== undefined) whereClauses.push(Prisma.sql`m."rating" >= ${minRating}`);

        if (search && search.trim()) {
            const searchPattern = `%${search.trim()}%`;
            whereClauses.push(Prisma.sql`(
        m."firstName" ILIKE ${searchPattern} OR
        m."lastName" ILIKE ${searchPattern} OR
        m."description" ILIKE ${searchPattern} OR
        m."slug" ILIKE ${searchPattern}
      )`);
        }

        if (tariffType) {
            whereClauses.push(Prisma.sql`m."tariffType" = ${tariffType}::"TariffType"`);
            if (tariffType !== 'BASIC') {
                whereClauses.push(Prisma.sql`m."tariffExpiresAt" > ${now}`);
            }
        }

        const whereClause = whereClauses.length > 0
            ? Prisma.sql`WHERE ${Prisma.join(whereClauses, ' AND ')}`
            : Prisma.empty;

        // Строим SQL для пинов
        const pinRankSql = this.buildPinRankSql(now, categoryId, cityId);

        // Строим SQL для тарифов
        const tariffRankSql = this.buildTariffRankSql(now);

        // Строим SQL для сортировки
        const sortSql = this.buildSortSql(sortBy, sortOrder);

        // Левый джойн для пинов (если есть активный пин для категории/города)
        const pinJoinConditions: Prisma.Sql[] = [
            Prisma.sql`mp."masterId" = m."id"`,
            Prisma.sql`mp."startsAt" <= ${now}`,
            Prisma.sql`mp."expiresAt" > ${now}`,
        ];

        if (categoryId) {
            pinJoinConditions.push(Prisma.sql`(mp."categoryId" = ${categoryId} OR mp."categoryId" IS NULL)`);
        }
        if (cityId) {
            pinJoinConditions.push(Prisma.sql`(mp."cityId" = ${cityId} OR mp."cityId" IS NULL)`);
        }

        const pinJoinClause = Prisma.sql`
      LEFT JOIN "master_pins" mp ON ${Prisma.join(pinJoinConditions, ' AND ')}
    `;

        // Финальный запрос
        const query = Prisma.sql`
      SELECT m."id"
      FROM "masters" m
      INNER JOIN "users" u ON u."id" = m."userId"
      ${pinJoinClause}
      ${whereClause}
      ORDER BY
        (${pinRankSql}) DESC,
        (${tariffRankSql}) DESC,
        ${sortSql}
      LIMIT ${take}
      OFFSET ${skip}
    `;

        const result = await this.prisma.$queryRaw<Array<{ id: string }>>(query);
        return result.map((r) => r.id);
    }
}
