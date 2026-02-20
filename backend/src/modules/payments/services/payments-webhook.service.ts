import { Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../../shared/database/prisma.service';
import { MastersPinsService } from '../../masters/services/masters-pins.service';
import { InAppNotificationService } from '../../notifications/services/in-app-notification.service';
import { CacheService } from '../../shared/cache/cache.service';
import { NotificationCategory, TariffType } from '@prisma/client';
import { PaymentStatus } from '../../../common/constants';

@Injectable()
export class PaymentsWebhookService {
  private readonly logger = new Logger(PaymentsWebhookService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly pinsService: MastersPinsService,
    private readonly inAppNotifications: InAppNotificationService,
    private readonly cache: CacheService,
  ) {}

  /**
   * Обработка успешного завершения сессии (checkout.session.completed)
   * @param session Объект сессии Stripe
   */
  async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const metadata = session.metadata;
    if (!metadata) throw new Error('No metadata in session');

    const {
      masterId,
      tariffType,
      days,
      pinType,
      categoryId,
      cityId,
      paymentType,
      photoPackage,
    } = metadata;

    // 1. Обновляем статус платежа в БД
    await this.prisma.payment.updateMany({
      where: { stripeSession: session.id },
      data: {
        status: PaymentStatus.SUCCESS,
        stripeId: session.payment_intent as string,
        paidAt: new Date(),
      },
    });

    // 2. Выполняем действия в зависимости от типа платежа
    if (paymentType === 'EXTRA_PHOTOS' && photoPackage) {
      await this.handleExtraPhotosUpdate(masterId, parseInt(photoPackage));
      return;
    }

    if (paymentType === 'PREMIUM_LEAD') {
      // Для лидов платеж уже помечен как успешный, дальнейшие действия в модуле Leads
      return;
    }

    if (pinType === 'category' || pinType === 'city') {
      await this.pinsService.createPin(masterId, {
        categoryId: categoryId || undefined,
        cityId: cityId || undefined,
        days: parseInt(days || '30'),
      });
    } else if (tariffType) {
      await this.updateMasterTariff(
        masterId,
        tariffType as TariffType,
        parseInt(days || '30'),
      );
    }

    // In-app уведомление мастеру и админам об успешной оплате
    try {
      const master = await this.prisma.master.findUnique({
        where: { id: masterId },
        select: { userId: true },
      });
      if (master && tariffType) {
        const amount =
          typeof session.amount_total === 'number'
            ? (session.amount_total / 100).toString()
            : '0';
        await this.inAppNotifications.notifyPaymentSuccess(master.userId, {
          paymentId: session.id,
          tariffType,
          amount,
        });
      } else if (master) {
        await this.inAppNotifications.notify({
          userId: master.userId,
          category: NotificationCategory.PAYMENT_SUCCESS,
          title: 'Оплата прошла успешно',
          message: 'Оплата подтверждена',
          metadata: { masterId, tariffType, sessionId: session.id },
        });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.logger.warn(`Failed to send in-app payment notification: ${msg}`);
    }
  }

  /**
   * Обработка истечения срока сессии
   * @param session Объект сессии
   */
  async handleCheckoutExpired(session: Stripe.Checkout.Session) {
    await this.prisma.payment.updateMany({
      where: { stripeSession: session.id },
      data: { status: PaymentStatus.FAILED },
    });
  }

  /**
   * Обработка неудачного платежа
   * @param paymentIntent Объект платежного намерения
   */
  async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const sessionId = paymentIntent.metadata?.session_id;
    const masterId = paymentIntent.metadata?.masterId;
    if (sessionId) {
      await this.prisma.payment.updateMany({
        where: { stripeSession: sessionId },
        data: { status: PaymentStatus.FAILED },
      });
    }

    // In-app уведомление мастеру о неудачном платеже
    if (masterId) {
      try {
        const master = await this.prisma.master.findUnique({
          where: { id: masterId },
          select: { userId: true },
        });
        if (master) {
          await this.inAppNotifications.notify({
            userId: master.userId,
            category: NotificationCategory.PAYMENT_FAILED,
            title: 'Ошибка оплаты',
            message: 'Платёж не прошёл. Пожалуйста, попробуйте ещё раз.',
            metadata: { masterId, sessionId },
            priority: 'high',
          });
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        this.logger.warn(
          `Failed to send in-app payment failed notification: ${msg}`,
        );
      }
    }
  }

  /**
   * Обновление тарифа мастера
   */
  private async updateMasterTariff(
    masterId: string,
    tariffTypeStr: string,
    days: number,
  ) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);

    let tariffType: TariffType;
    switch (tariffTypeStr) {
      case 'VIP':
        tariffType = TariffType.VIP;
        break;
      case 'PREMIUM':
        tariffType = TariffType.PREMIUM;
        break;
      default:
        tariffType = TariffType.BASIC;
    }

    const master = await this.prisma.master.update({
      where: { id: masterId },
      data: {
        tariffType,
        tariffExpiresAt: expiresAt,
        isFeatured: tariffType !== TariffType.BASIC,
        tariffCancelAtPeriodEnd: false,
        pendingUpgradeTo: null,
        pendingUpgradeCreatedAt: null,
      },
      select: { userId: true },
    });

    await this.invalidateCachesForTariffChange(masterId, master.userId);
  }

  /**
   * Инвалидация кэшей при изменении тарифа.
   * Без этого PlansGuard и JWT strategy продолжают возвращать старые данные из кэша.
   */
  private async invalidateCachesForTariffChange(
    masterId: string,
    userId: string,
  ): Promise<void> {
    try {
      await Promise.all([
        this.cache.del(this.cache.keys.userMasterProfile(userId)),
        this.cache.del(this.cache.keys.userProfile(userId)),
        this.cache.invalidate(`cache:master:${masterId}:*`),
        this.cache.invalidate('cache:search:masters:*'),
        this.cache.invalidate('cache:masters:top:*'),
        this.cache.invalidate('cache:masters:popular:*'),
        this.cache.invalidate('cache:masters:new:*'),
      ]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.logger.warn(
        `Failed to invalidate caches after tariff change: ${msg}`,
      );
    }
  }

  /**
   * Завершение оплаты по MIA callback (orderId = payment.id)
   */
  async completeMiaTariffPayment(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: orderId },
    });
    if (!payment || payment.status !== PaymentStatus.PENDING) return;
    const meta =
      (payment.metadata as { provider?: string; days?: number }) || {};
    if (meta.provider !== 'MIA') return;

    await this.prisma.payment.update({
      where: { id: orderId },
      data: { status: PaymentStatus.SUCCESS, paidAt: new Date() },
    });

    const days = meta.days ?? 30;
    await this.updateMasterTariff(
      payment.masterId,
      String(payment.tariffType),
      days,
    );
  }

  /**
   * Обновление лимита фото
   */
  private async handleExtraPhotosUpdate(
    masterId: string,
    photoPackage: number,
  ) {
    await this.prisma.master.update({
      where: { id: masterId },
      data: { extraPhotosCount: { increment: photoPackage } },
    });
  }
}
