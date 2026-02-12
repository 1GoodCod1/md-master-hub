import { Injectable, BadRequestException } from '@nestjs/common';
import type { JwtUser } from '../../common/interfaces/jwt-user.interface';
import { PrismaService } from '../shared/database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { InAppNotificationService } from '../notifications/services/in-app-notification.service';
import { WebsocketService } from '../websocket/websocket.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { LeadsValidationService } from './services/leads-validation.service';
import { LeadsSpamService } from './services/leads-spam.service';
import { LeadsAnalyticsService } from './services/leads-analytics.service';
import { LeadsQueryService } from './services/leads-query.service';
import { LeadsActionsService } from './services/leads-actions.service';

@Injectable()
export class LeadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly inAppNotifications: InAppNotificationService,
    private readonly websocketService: WebsocketService,
    private readonly validationService: LeadsValidationService,
    private readonly spamService: LeadsSpamService,
    private readonly analyticsService: LeadsAnalyticsService,
    private readonly queryService: LeadsQueryService,
    private readonly actionsService: LeadsActionsService,
  ) {}

  /**
   * Главный метод создания лида (Координатор)
   */
  async create(
    createLeadDto: CreateLeadDto,
    authUser?: JwtUser,
    ipAddress?: string,
  ) {
    const {
      masterId,
      clientPhone,
      clientName,
      message,
      fileIds,
      premiumPaymentSessionId,
    } = createLeadDto;

    // 1. Валидация (Мастер, Права, Файлы)
    const master = await this.validationService.validateCreate(
      masterId,
      authUser,
      fileIds,
    );

    // 2. Проверка премиум статуса
    const isPremium = await this.checkPremiumPayment(premiumPaymentSessionId);

    // 3. Защита от спама (только для обычных лидов)
    if (!isPremium) {
      await this.spamService.checkProtection(createLeadDto, ipAddress);
    }

    // 4. Определение clientId и расчет Spam Score
    const clientId: string | null =
      authUser?.id && authUser?.role === 'CLIENT' ? authUser.id : null;
    const spamScore = isPremium
      ? 0
      : this.spamService.calculateSpamScore(createLeadDto);

    // 4.0. Если clientName пусто и клиент залогинен — взять имя из профиля User
    let resolvedClientName = clientName?.trim() || null;
    if (!resolvedClientName && clientId) {
      const user = await this.prisma.user.findUnique({
        where: { id: clientId },
        select: { firstName: true, lastName: true },
      });
      if (user) {
        const full = [user.firstName, user.lastName]
          .filter(Boolean)
          .join(' ')
          .trim();
        if (full) resolvedClientName = full;
      }
    }

    // 4.1. Проверка на существующую открытую заявку от этого клиента к этому мастеру
    if (clientId) {
      const existingOpenLead = await this.prisma.lead.findFirst({
        where: {
          clientId,
          masterId,
          status: { in: ['NEW', 'IN_PROGRESS'] },
        },
        select: { id: true, status: true, createdAt: true },
      });

      if (existingOpenLead) {
        throw new BadRequestException(
          'У вас уже есть активная заявка к этому мастеру. Дождитесь её завершения перед отправкой новой.',
        );
      }
    }

    // 5. Сохранение в базу данных
    const lead = await this.prisma.lead.create({
      data: {
        masterId,
        clientPhone,
        clientName: resolvedClientName,
        clientId,
        message,
        spamScore,
        isPremium,
        files: fileIds?.length
          ? {
              createMany: {
                data: fileIds.map((id) => ({ fileId: id })),
                skipDuplicates: true,
              },
            }
          : undefined,
      },
      include: {
        files: { include: { file: true } },
      },
    });

    // 6. Увеличение счетчика лидов за день и активных лидов
    const updatedMaster = await this.prisma.master.update({
      where: { id: masterId },
      data: {
        leadsReceivedToday: {
          increment: 1,
        },
        currentActiveLeads: {
          increment: 1,
        },
      },
      select: {
        currentActiveLeads: true,
        maxActiveLeads: true,
        availabilityStatus: true,
      },
    });

    // Автоматически установить статус BUSY если достигнут лимит
    if (
      updatedMaster.currentActiveLeads >= updatedMaster.maxActiveLeads &&
      updatedMaster.availabilityStatus === 'AVAILABLE'
    ) {
      await this.prisma.master.update({
        where: { id: masterId },
        data: {
          availabilityStatus: 'BUSY',
        },
      });
    }

    // 7. Пост-процессинг (Аналитика, Счётчики, Кеш)
    await this.analyticsService.handlePostCreation(masterId);

    // 8. Автоматическое создание беседы (чата) для лида
    try {
      await this.prisma.conversation.create({
        data: {
          leadId: lead.id,
          masterId: lead.masterId,
          clientId: lead.clientId,
          clientPhone: lead.clientPhone,
        },
      });
    } catch (error) {
      // Conversation creation is not critical - log and continue
      console.error(
        'Failed to auto-create conversation for lead:',
        lead.id,
        error,
      );
    }

    // 9. Уведомление мастера (SMS; Telegram и WhatsApp — по привязанным каналам premium)
    const tg = master.telegramChatId as string | null | undefined;
    const wa = master.whatsappPhone as string | null | undefined;
    const notificationOptions: {
      telegramChatId?: string;
      whatsappPhone?: string;
    } = {
      ...(tg ? { telegramChatId: tg } : {}),
      ...(wa ? { whatsappPhone: wa } : {}),
    };
    await this.notificationsService.sendLeadNotification(
      master.user.phone,
      {
        leadId: lead.id,
        clientName,
        clientPhone,
        message,
        isPremium,
      },
      notificationOptions,
    );

    // 10. Real-time уведомление мастеру в приложении (WebSocket; комната user:${master.userId})
    try {
      const leadPayload = {
        leadId: lead.id,
        clientName,
        clientPhone,
        message: message ?? '',
        isPremium,
      };
      await this.websocketService.sendNewLeadNotification(
        masterId,
        leadPayload,
        master.userId,
      );
    } catch (err) {
      console.error('Failed to send WebSocket lead notification:', err);
    }

    // 10.1. Уведомление клиенту: заявка отправлена (колокольчик)
    if (clientId) {
      try {
        const masterName =
          [master.user.firstName, master.user.lastName]
            .filter(Boolean)
            .join(' ')
            .trim() || 'мастеру';
        await this.websocketService.sendLeadSentToClient(clientId, {
          leadId: lead.id,
          masterName,
        });

        // In-app уведомление клиенту
        await this.inAppNotifications
          .notifyLeadSentToClient(clientId, { leadId: lead.id, masterName })
          .catch(() => {});
      } catch (err) {
        console.error('Failed to send WebSocket lead-sent to client:', err);
      }
    }

    // 11. In-app уведомление мастеру (сохраняется в БД + отправляется через WebSocket)
    try {
      await this.inAppNotifications.notifyNewLead(master.userId, {
        leadId: lead.id,
        clientName: clientName || undefined,
        clientPhone,
        masterId,
      });
    } catch (err) {
      console.error('Failed to save in-app notification for lead:', err);
    }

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
        },
      },
    });

    if (!payment) {
      throw new BadRequestException(
        'Premium payment not found or not completed',
      );
    }

    return true;
  }

  // ==================== ДЕЛЕГИРОВАНИЕ (ПОИСК И ОБНОВЛЕНИЕ) ====================

  async findAll(authUser: JwtUser, status?: string) {
    return this.queryService.findAll(authUser, status);
  }

  async findOne(idOrEncoded: string, authUser: JwtUser) {
    return this.queryService.findOne(idOrEncoded, authUser);
  }

  async updateStatus(
    leadId: string,
    authUser: JwtUser,
    updateDto: UpdateLeadStatusDto,
  ) {
    const updated = await this.actionsService.updateStatus(
      leadId,
      authUser,
      updateDto,
    );
    try {
      const master = await this.prisma.master.findUnique({
        where: { id: updated.masterId },
        select: { userId: true },
      });
      if (master) {
        await this.inAppNotifications.notifyLeadStatusUpdated(master.userId, {
          leadId: updated.id,
          status: updated.status,
        });
      }
    } catch (err) {
      console.error('Failed to send lead status notification:', err);
    }
    return updated;
  }

  async getStats(authUser: JwtUser) {
    return this.queryService.getStats(authUser);
  }

  async subscribeToAvailability(clientId: string, masterId: string) {
    // Проверяем существование мастера
    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
      select: { id: true, availabilityStatus: true },
    });

    if (!master) {
      throw new BadRequestException('Master not found');
    }

    // Создаём или обновляем подписку
    const subscription =
      await this.prisma.masterAvailabilitySubscription.upsert({
        where: {
          clientId_masterId: {
            clientId,
            masterId,
          },
        },
        create: {
          clientId,
          masterId,
        },
        update: {
          notifiedAt: null, // Сбрасываем если уже были уведомления
        },
      });

    return {
      success: true,
      message: 'You will be notified when this master becomes available',
      subscription,
    };
  }

  async unsubscribeFromAvailability(clientId: string, masterId: string) {
    await this.prisma.masterAvailabilitySubscription.deleteMany({
      where: {
        clientId,
        masterId,
      },
    });

    return {
      success: true,
      message: 'Unsubscribed from notifications',
    };
  }

  /**
   * Проверка наличия активной заявки от клиента к мастеру
   */
  async getActiveLeadToMaster(clientId: string, masterId: string) {
    const activeLead = await this.prisma.lead.findFirst({
      where: {
        clientId,
        masterId,
        status: { in: ['NEW', 'IN_PROGRESS'] },
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        message: true,
        conversation: {
          select: {
            id: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return activeLead;
  }
}
