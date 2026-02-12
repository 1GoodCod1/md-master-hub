import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { CreatePinPaymentDto } from './dto/create-pin-payment.dto';
import { CreateExtraPhotosPaymentDto } from './dto/create-extra-photos-payment.dto';
import { CreatePremiumLeadPaymentDto } from './dto/create-premium-lead-payment.dto';
import { PaymentsStripeService } from './services/payments-stripe.service';
import { PaymentsMiaService } from './services/payments-mia.service';
import { PaymentsWebhookService } from './services/payments-webhook.service';
import { PaymentsQueryService } from './services/payments-query.service';
import { PaymentsUpgradeService } from './services/payments-upgrade.service';
import type { JwtUser } from '../../common/interfaces/jwt-user.interface';

/**
 * PaymentsService — координатор модуля платежей.
 * Делегирует выполнение специализированным сервисам и обрабатывает логику доступа.
 */
@Injectable()
export class PaymentsService {
  constructor(
    private readonly stripeService: PaymentsStripeService,
    private readonly miaService: PaymentsMiaService,
    private readonly webhookService: PaymentsWebhookService,
    private readonly queryService: PaymentsQueryService,
    private readonly upgradeService: PaymentsUpgradeService,
    private readonly configService: ConfigService,
  ) {}

  // ==================== СОЗДАНИЕ ПЛАТЕЖЕЙ ====================

  async createCheckoutSession(dto: CreatePaymentDto, userId: string) {
    return this.stripeService.createTariffCheckout(dto, userId);
  }

  async createPinCheckoutSession(dto: CreatePinPaymentDto, userId: string) {
    return this.stripeService.createPinCheckout(dto, userId);
  }

  async createExtraPhotosCheckout(
    dto: CreateExtraPhotosPaymentDto,
    userId: string,
  ) {
    return this.stripeService.createExtraPhotosCheckout(dto, userId);
  }

  async createPremiumLeadCheckout(
    dto: CreatePremiumLeadPaymentDto,
    userId?: string,
  ) {
    return this.stripeService.createPremiumLeadCheckout(dto, userId);
  }

  async createMiaCheckout(dto: CreatePaymentDto, userId: string) {
    return this.miaService.createTariffQrPayment(dto, userId);
  }

  async handleMiaCallback(orderId: string) {
    await this.webhookService.completeMiaTariffPayment(orderId);
    return { received: true };
  }

  async simulateMiaSandboxPayment(paymentId: string, userId: string) {
    return this.miaService.simulateSandboxPayment(paymentId, userId);
  }

  // ==================== ВЕБХУКИ ====================

  async handleWebhook(payload: Buffer | string, signature: string) {
    const webhookSecret = this.configService.get<string>(
      'stripe.webhookSecret',
    );
    const stripe = this.stripeService.getStripeInstance();

    if (!webhookSecret) {
      throw new BadRequestException('Webhook secret not configured');
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(`Webhook Error: ${msg}`);
    }

    switch (event.type) {
      case 'checkout.session.completed':
        await this.webhookService.handleCheckoutCompleted(event.data.object);
        break;
      case 'checkout.session.expired':
        await this.webhookService.handleCheckoutExpired(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await this.webhookService.handlePaymentFailed(event.data.object);
        break;
    }

    return { received: true };
  }

  // ==================== ЗАПРОСЫ И СТАТИСТИКА ====================

  /**
   * Получить платежи мастера с проверкой прав (ADMIN или сам мастер)
   */
  async getPaymentsForMaster(masterId: string, authUser: JwtUser) {
    this.validateMasterAccess(masterId, authUser);
    return this.queryService.getPaymentsForMaster(masterId);
  }

  /**
   * Получить статистику платежей с проверкой прав
   */
  async getPaymentStats(masterId: string, authUser: JwtUser) {
    this.validateMasterAccess(masterId, authUser);
    return this.queryService.getPaymentStats(masterId);
  }

  async checkPremiumLeadPayment(sessionId: string) {
    return this.queryService.checkPremiumLeadPayment(sessionId);
  }

  // ==================== УПРАВЛЕНИЕ АПГРЕЙДАМИ ====================

  async confirmPendingUpgrade(userId: string) {
    return this.upgradeService.confirmPendingUpgrade(userId);
  }

  async cancelPendingUpgrade(userId: string) {
    return this.upgradeService.cancelPendingUpgrade(userId);
  }

  async cancelTariffAtPeriodEnd(userId: string) {
    return this.upgradeService.cancelTariffAtPeriodEnd(userId);
  }

  // ==================== ВСПОМОГАТЕЛЬНЫЕ ====================

  /**
   * Универсальная проверка прав доступа к финансовым данным мастера
   */
  private validateMasterAccess(masterId: string, authUser: JwtUser) {
    if (authUser.role === 'ADMIN') return;

    const ownMasterId = authUser.masterProfile?.id;
    if (!ownMasterId || ownMasterId !== masterId) {
      throw new ForbiddenException('Access to payment data denied');
    }
  }
}
