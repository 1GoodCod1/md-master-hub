import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { LeadsValidationService } from './services/leads-validation.service';
import { LeadsSpamService } from './services/leads-spam.service';
import { LeadsAnalyticsService } from './services/leads-analytics.service';

import { decodeId } from '../../shared/utils/id-encoder';

@Injectable()
export class LeadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly notificationsService: NotificationsService,
    private readonly validationService: LeadsValidationService,
    private readonly spamService: LeadsSpamService,
    private readonly analyticsService: LeadsAnalyticsService,
  ) { }

  /**
   * Главный метод создания лида (Координатор)
   */
  async create(createLeadDto: CreateLeadDto, authUser?: any, ipAddress?: string) {
    const { masterId, clientPhone, clientName, message, fileIds, premiumPaymentSessionId } = createLeadDto;

    // 1. Валидация (Мастер, Права, Файлы)
    const master = await this.validationService.validateCreate(masterId, authUser, fileIds);

    // 2. Проверка премиум статуса
    const isPremium = await this.checkPremiumPayment(premiumPaymentSessionId);

    // 3. Защита от спама (только для обычных лидов)
    if (!isPremium) {
      await this.spamService.checkProtection(createLeadDto, ipAddress);
    }

    // 4. Определение clientId и расчет Spam Score
    const clientId = authUser?.id && authUser?.role === 'CLIENT' ? authUser.id : null;
    const spamScore = isPremium ? 0 : await this.spamService.calculateSpamScore(createLeadDto);

    // 5. Сохранение в базу данных
    const lead = await this.prisma.lead.create({
      data: {
        masterId,
        clientPhone,
        clientName,
        clientId,
        message,
        spamScore,
        isPremium,
        files: fileIds?.length ? {
          createMany: {
            data: fileIds.map((id) => ({ fileId: id })),
            skipDuplicates: true,
          },
        } : undefined,
      },
      include: {
        files: { include: { file: true } },
      },
    });

    // 6. Пост-процессинг (Аналитика, Счётчики, Кеш)
    await this.analyticsService.handlePostCreation(masterId);

    // 7. Уведомление мастера
    await this.notificationsService.sendLeadNotification(master.user.phone, {
      leadId: lead.id,
      clientName,
      clientPhone,
      message,
      isPremium,
    });

    return lead;
  }

  /**
   * Проверка платежа за премиум-выделение лида
   */
  private async checkPremiumPayment(sessionId?: string): Promise<boolean> {
    if (!sessionId) return false;

    const payment = await this.prisma.payment.findFirst({
      where: {
        stripeSession: sessionId,
        status: 'SUCCESS',
        metadata: {
          path: ['paymentType'],
          equals: 'PREMIUM_LEAD',
        } as any,
      },
    });

    if (!payment) {
      throw new BadRequestException('Premium payment not found or not completed');
    }

    return true;
  }

  // ==================== ОСТАЛЬНЫЕ МЕТОДЫ (ПОИСК И ОБНОВЛЕНИЕ) ====================

  /**
   * Получение всех лидов в зависимости от роли (Клиент или Мастер)
   */
  async findAll(authUser: any, status?: string) {
    if (authUser.role === 'CLIENT') {
      const userId = authUser.id;
      const phone = authUser.phone || '';
      return this.findAllForClient(userId, phone, status);
    }

    const masterId = authUser.masterProfile?.id;
    if (!masterId && authUser.role !== 'ADMIN') {
      throw new BadRequestException('Master profile not found');
    }

    // Для админа без профиля мастера (или если нужен конкретный список)
    return this.findAllForMaster(masterId, status);
  }

  private async findAllForMaster(masterId: string, status?: string) {
    const cacheKey = this.cache.keys.masterLeads(masterId, status || null, 1);

    return this.cache.getOrSet(
      cacheKey,
      async () => {
        const where: any = { masterId };
        if (status) where.status = status;

        return this.prisma.lead.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          include: {
            files: { include: { file: true } },
            master: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                slug: true,
                category: { select: { id: true, name: true } },
                city: { select: { id: true, name: true } },
              },
            },
          },
        });
      },
      this.cache.ttl.leads,
    );
  }

  private async findAllForClient(userId: string, clientPhone: string, status?: string) {
    const where: any = {
      OR: [
        { clientId: userId },
        { clientPhone },
      ],
    };
    if (status) where.status = status;

    return this.prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        files: { include: { file: true } },
        master: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            slug: true,
            category: { select: { id: true, name: true } },
            city: { select: { id: true, name: true } },
          },
        },
      },
    });
  }

  /**
   * Получение одного лида с проверкой прав мастера
   */
  async findOne(idOrEncoded: string, authUser: any) {
    const decodedId = decodeId(idOrEncoded);
    const leadId = decodedId || idOrEncoded;

    const masterId = authUser.masterProfile?.id;
    if (!masterId && authUser.role !== 'ADMIN') {
      throw new BadRequestException('Master profile not found');
    }

    const lead = await this.prisma.lead.findUnique({
      where: { id: leadId },
      include: { files: { include: { file: true } } },
    });

    if (!lead) throw new NotFoundException('Lead not found');

    if (authUser.role !== 'ADMIN' && lead.masterId !== masterId) {
      throw new ForbiddenException('Access denied');
    }

    return lead;
  }

  /**
   * Обновление статуса лида
   */
  async updateStatus(leadId: string, authUser: any, updateDto: UpdateLeadStatusDto) {
    const masterId = authUser.masterProfile?.id;
    if (!masterId && authUser.role !== 'ADMIN') {
      throw new BadRequestException('Master profile not found');
    }

    const lead = await this.prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    if (authUser.role !== 'ADMIN' && lead.masterId !== masterId) {
      throw new ForbiddenException('You can only update your own leads');
    }

    const updated = await this.prisma.lead.update({
      where: { id: leadId },
      data: {
        status: updateDto.status,
        updatedAt: new Date(),
      },
    });

    await this.cache.invalidate(`cache:master:${lead.masterId}:leads:*`);
    await this.cache.del(this.cache.keys.masterStats(lead.masterId));

    return updated;
  }

  /**
   * Получение статистики лидов
   */
  async getStats(authUser: any) {
    const masterId = authUser.masterProfile?.id;
    if (!masterId) {
      throw new BadRequestException('Master profile not found');
    }

    const [total, newLeads, inProgress, closed, spam] = await Promise.all([
      this.prisma.lead.count({ where: { masterId } }),
      this.prisma.lead.count({ where: { masterId, status: 'NEW' } }),
      this.prisma.lead.count({ where: { masterId, status: 'IN_PROGRESS' } }),
      this.prisma.lead.count({ where: { masterId, status: 'CLOSED' } }),
      this.prisma.lead.count({ where: { masterId, status: 'SPAM' } }),
    ]);

    return {
      total,
      byStatus: { newLeads, inProgress, closed, spam },
    };
  }
}