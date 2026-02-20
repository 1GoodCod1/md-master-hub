import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ReviewStatus } from '../../common/constants';
import { PrismaService } from '../shared/database/prisma.service';
import { CacheService } from '../shared/cache/cache.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from '@prisma/client';

/**
 * Сервис управления категориями услуг.
 * Обрабатывает бизнес-логику, кеширование и аналитику по категориям.
 */
@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  /**
   * Получение всех категорий с учетом фильтров.
   * Результаты кешируются для снижения нагрузки на БД.
   */
  async findAll(filters: Prisma.CategoryWhereInput = {}): Promise<Category[]> {
    const filterKey = JSON.stringify(filters);
    const cacheKey = this.cache.buildKey([
      'cache',
      'categories',
      'all',
      filterKey,
    ]);

    return this.cache.getOrSet(
      cacheKey,
      () =>
        this.prisma.category.findMany({
          where: filters,
          include: {
            _count: {
              select: { masters: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        }),
      this.cache.ttl.categories,
    );
  }

  /**
   * Поиск одной категории по ID.
   * Включает статистику количества мастеров и использует кеш.
   */
  async findOne(
    id: string,
  ): Promise<Category & { _count: { masters: number } }> {
    const cacheKey = this.cache.keys.categoryWithStats(id);

    const category = await this.cache.getOrSet(
      cacheKey,
      async () => {
        const found = await this.prisma.category.findUnique({
          where: { id },
          include: {
            _count: {
              select: { masters: true },
            },
          },
        });

        if (!found) {
          throw new NotFoundException(`Категория с ID "${id}" не найдена`);
        }

        return found;
      },
      this.cache.ttl.categories,
    );

    return category as Category & { _count: { masters: number } };
  }

  /**
   * Получение активных мастеров в конкретной категории с пагинацией.
   */
  async getMasters(categoryId: string, page: number = 1, limit: number = 20) {
    const where = {
      categoryId,
      user: {
        isBanned: false,
        isVerified: true,
      },
    };

    const [category, masters, total] = await Promise.all([
      this.findOne(categoryId),
      this.prisma.master.findMany({
        where,
        include: {
          category: true,
          city: true,
          _count: {
            select: {
              reviews: {
                where: { status: ReviewStatus.VISIBLE },
              },
            },
          },
        },
        orderBy: { rating: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.master.count({ where }),
    ]);

    return {
      category,
      masters,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Создание новой категории с последующей инвалидацией кеша.
   */
  async create(dto: CreateCategoryDto): Promise<Category> {
    try {
      const category = await this.prisma.category.create({
        data: dto,
      });

      await this.invalidateGlobalCaches();
      return category;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Ошибка при создании категории: ${message}`);
      throw error;
    }
  }

  /**
   * Обновление данных существующей категории.
   */
  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    // Проверяем существование перед обновлением
    await this.findOne(id);

    const updated = await this.prisma.category.update({
      where: { id },
      data: dto,
    });

    await this.invalidateCategoryCache(id);
    await this.invalidateGlobalCaches();

    return updated;
  }

  /**
   * Удаление категории (только если в ней нет мастеров).
   */
  async remove(id: string): Promise<Category> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: { select: { masters: true } },
      },
    });

    if (!category) {
      throw new NotFoundException(`Категория с ID "${id}" не найдена`);
    }

    if (category._count.masters > 0) {
      throw new BadRequestException(
        'Нельзя удалить категорию, в которой есть активные мастера',
      );
    }

    const deleted = await this.prisma.category.delete({
      where: { id },
    });

    await this.invalidateCategoryCache(id);
    await this.invalidateGlobalCaches();

    return deleted;
  }

  /**
   * Получение расширенной статистики по всем категориям.
   */
  async getStatistics() {
    const categories = await this.prisma.category.findMany({
      include: {
        _count: {
          select: { masters: true },
        },
        masters: {
          select: {
            rating: true,
            leadsCount: true,
          },
        },
      },
      orderBy: {
        masters: {
          _count: 'desc',
        },
      },
    });

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      mastersCount: category._count.masters,
      isActive: category.isActive,
      avgRating: this.calculateAverageRating(category.masters),
      totalLeads: category.masters.reduce((sum, m) => sum + m.leadsCount, 0),
    }));
  }

  // ==================== Вспомогательные методы (Private) ====================

  /**
   * Расчет среднего рейтинга мастеров в категории.
   */
  private calculateAverageRating(masters: Array<{ rating: number }>): number {
    if (masters.length === 0) return 0;
    const total = masters.reduce((sum, m) => sum + m.rating, 0);
    return Math.round((total / masters.length) * 10) / 10;
  }

  /**
   * Удаление кеша конкретной категории.
   */
  private async invalidateCategoryCache(id: string) {
    await this.cache.del(this.cache.keys.categoryWithStats(id));
  }

  /**
   * Полная очистка глобальных ключей кеша категорий.
   */
  private async invalidateGlobalCaches() {
    await Promise.all([
      this.cache.invalidate('cache:categories:all:*'),
      this.cache.invalidate('cache:search:masters:*'),
      this.cache.del(this.cache.keys.categoriesAll()),
    ]);
  }
}
