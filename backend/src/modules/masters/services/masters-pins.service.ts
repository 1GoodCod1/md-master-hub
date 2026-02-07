import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class MastersPinsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Получить активные закрепления мастера
   */
  async getMyPins(userId: string) {
    const master = await this.prisma.master.findUnique({ where: { userId } });
    if (!master) throw new NotFoundException('Master profile not found');

    const now = new Date();
    const pins = await this.prisma.masterPin.findMany({
      where: {
        masterId: master.id,
        expiresAt: { gt: now },
      },
      include: {
        category: true,
        city: true,
      },
      orderBy: { expiresAt: 'asc' },
    });

    return pins;
  }

  /**
   * Создать закрепление (после оплаты)
   */
  async createPin(
    masterId: string,
    data: { categoryId?: string; cityId?: string; days: number },
  ) {
    const { categoryId, cityId, days } = data;

    // Валидация: должен быть указан либо categoryId, либо cityId
    if (!categoryId && !cityId) {
      throw new BadRequestException(
        'Either categoryId or cityId must be provided',
      );
    }

    if (categoryId && cityId) {
      throw new BadRequestException(
        'Cannot pin to both category and city at the same time. Choose one.',
      );
    }

    // Проверка существования категории/города
    if (categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (!category) throw new NotFoundException('Category not found');
    }

    if (cityId) {
      const city = await this.prisma.city.findUnique({ where: { id: cityId } });
      if (!city) throw new NotFoundException('City not found');
    }

    // Проверка на существующее активное закрепление
    const now = new Date();
    const existingPin = await this.prisma.masterPin.findFirst({
      where: {
        masterId,
        expiresAt: { gt: now },
        ...(categoryId ? { categoryId } : { cityId }),
      },
    });

    if (existingPin) {
      // Продлеваем существующее закрепление
      const newExpiresAt = new Date(existingPin.expiresAt);
      newExpiresAt.setDate(newExpiresAt.getDate() + days);

      return this.prisma.masterPin.update({
        where: { id: existingPin.id },
        data: { expiresAt: newExpiresAt },
        include: { category: true, city: true },
      });
    }

    // Создаем новое закрепление
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);

    return this.prisma.masterPin.create({
      data: {
        masterId,
        categoryId: categoryId || null,
        cityId: cityId || null,
        expiresAt,
      },
      include: {
        category: true,
        city: true,
      },
    });
  }

  /**
   * Удалить закрепление
   */
  async deletePin(userId: string, pinId: string) {
    const master = await this.prisma.master.findUnique({ where: { userId } });
    if (!master) throw new NotFoundException('Master profile not found');

    const pin = await this.prisma.masterPin.findUnique({
      where: { id: pinId },
    });

    if (!pin) throw new NotFoundException('Pin not found');
    if (pin.masterId !== master.id) {
      throw new BadRequestException('You can only delete your own pins');
    }

    await this.prisma.masterPin.delete({ where: { id: pinId } });
    return { success: true };
  }

  /**
   * Получить статистику закреплений для мастера
   */
  async getPinStats(userId: string) {
    const master = await this.prisma.master.findUnique({ where: { userId } });
    if (!master) throw new NotFoundException('Master profile not found');

    const now = new Date();
    const [active, expired, total] = await Promise.all([
      this.prisma.masterPin.count({
        where: {
          masterId: master.id,
          expiresAt: { gt: now },
        },
      }),
      this.prisma.masterPin.count({
        where: {
          masterId: master.id,
          expiresAt: { lte: now },
        },
      }),
      this.prisma.masterPin.count({
        where: { masterId: master.id },
      }),
    ]);

    return { active, expired, total };
  }
}
