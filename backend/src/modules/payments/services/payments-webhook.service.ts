import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../../shared/database/prisma.service';
import { MastersPinsService } from '../../masters/services/masters-pins.service';
import { TariffType } from '@prisma/client';

@Injectable()
export class PaymentsWebhookService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pinsService: MastersPinsService,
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
        status: 'SUCCESS',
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
  }

  /**
   * Обработка истечения срока сессии
   * @param session Объект сессии
   */
  async handleCheckoutExpired(session: Stripe.Checkout.Session) {
    await this.prisma.payment.updateMany({
      where: { stripeSession: session.id },
      data: { status: 'FAILED' },
    });
  }

  /**
   * Обработка неудачного платежа
   * @param paymentIntent Объект платежного намерения
   */
  async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const sessionId = paymentIntent.metadata?.session_id;
    if (sessionId) {
      await this.prisma.payment.updateMany({
        where: { stripeSession: sessionId },
        data: { status: 'FAILED' },
      });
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

    await this.prisma.master.update({
      where: { id: masterId },
      data: {
        tariffType,
        tariffExpiresAt: expiresAt,
        isFeatured: tariffType !== TariffType.BASIC,
      },
    });
  }

  /**
   * Завершение оплаты по MIA callback (orderId = payment.id)
   */
  async completeMiaTariffPayment(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: orderId },
    });
    if (!payment || payment.status !== 'PENDING') return;
    const meta =
      (payment.metadata as { provider?: string; days?: number }) || {};
    if (meta.provider !== 'MIA') return;

    await this.prisma.payment.update({
      where: { id: orderId },
      data: { status: 'SUCCESS', paidAt: new Date() },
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
