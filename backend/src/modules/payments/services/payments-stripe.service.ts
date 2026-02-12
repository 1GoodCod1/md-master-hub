import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../../shared/database/prisma.service';
import { TariffsService } from '../../tariffs/tariffs.service';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import { CreatePinPaymentDto } from '../dto/create-pin-payment.dto';
import {
  CreateExtraPhotosPaymentDto,
  ExtraPhotosPackage,
} from '../dto/create-extra-photos-payment.dto';
import { CreatePremiumLeadPaymentDto } from '../dto/create-premium-lead-payment.dto';
import { Prisma, TariffType } from '@prisma/client';
import { getEffectiveTariff } from '../../../common/helpers/plans';

@Injectable()
export class PaymentsStripeService {
  private stripe: Stripe;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly tariffsService: TariffsService,
  ) {
    const stripeSecretKey = configService.get<string>('stripe.secretKey');
    if (!stripeSecretKey)
      throw new Error('Stripe secret key is not configured');
    this.stripe = new Stripe(stripeSecretKey);
  }

  /**
   * Создать сессию оплаты за тариф (VIP/PREMIUM)
   * @param dto Данные для создания платежа
   * @param userId ID пользователя-мастера
   */
  async createTariffCheckout(dto: CreatePaymentDto, userId: string) {
    const { masterId, tariffType } = dto;

    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
      include: { user: { select: { isVerified: true } } },
    });

    if (!master) throw new NotFoundException('Master not found');
    if (!master.user.isVerified) {
      throw new ForbiddenException(
        'Account verification required to purchase tariffs.',
      );
    }

    const currentEffectiveTariff = getEffectiveTariff(master);

    // Логика перехода VIP -> PREMIUM через pending upgrade
    if (currentEffectiveTariff === 'VIP' && tariffType === 'PREMIUM') {
      const canUpgrade =
        !master.tariffExpiresAt ||
        new Date(master.tariffExpiresAt).getTime() <= Date.now() ||
        new Date(master.tariffExpiresAt).getTime() - Date.now() <=
          2 * 24 * 60 * 60 * 1000;

      if (!canUpgrade)
        throw new BadRequestException(
          'Upgrade to PREMIUM available only when VIP expires soon.',
        );
      if (master.pendingUpgradeTo)
        throw new BadRequestException('Already have a pending upgrade.');

      await this.prisma.master.update({
        where: { id: masterId },
        data: {
          pendingUpgradeTo: 'PREMIUM',
          pendingUpgradeCreatedAt: new Date(),
        },
      });

      return { pendingUpgrade: true, message: 'Upgrade request created.' };
    }

    const priceId = await this.getPriceId(tariffType);
    if (!priceId?.trim()) {
      throw new BadRequestException(
        `Stripe price not configured for tariff ${tariffType}. Set stripe.priceVip / stripe.pricePremium in config or add stripePriceId to tariff.`,
      );
    }
    const amount = await this.getAmount(tariffType);
    const days = await this.getDays(tariffType);

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'payment',
      success_url: `${this.configService.get('frontendUrl')}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('frontendUrl')}/cancel`,
      metadata: { masterId, tariffType, days: days.toString() },
    });

    if (!session.url) {
      throw new BadRequestException(
        'Stripe did not return checkout URL. Check Stripe dashboard and price configuration.',
      );
    }

    await this.prisma.payment.create({
      data: {
        masterId,
        userId,
        amount,
        currency: 'MDL',
        tariffType,
        stripeSession: session.id,
        status: 'PENDING',
      },
    });

    return { url: session.url, sessionId: session.id };
  }

  /**
   * Создать сессию оплаты за закрепление (Pin)
   * @param dto Данные закрепления
   * @param userId ID пользователя
   */
  async createPinCheckout(dto: CreatePinPaymentDto, userId: string) {
    const { categoryId, cityId, days } = dto;
    const master = await this.prisma.master.findUnique({ where: { userId } });
    if (!master) throw new NotFoundException('Master profile not found');

    const pinType = categoryId ? 'category' : 'city';
    const amount = pinType === 'category' ? 149 : 199;
    const totalAmount = Math.ceil((amount * days) / 30);

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'mdl',
            product_data: {
              name: `Закрепление в ${pinType === 'category' ? 'категории' : 'городе'}`,
              description: `Закрепление профиля в топ-3 на ${days} дней`,
            },
            unit_amount: totalAmount * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${this.configService.get('frontendUrl')}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('frontendUrl')}/cancel`,
      metadata: {
        masterId: master.id,
        pinType,
        categoryId: categoryId || '',
        cityId: cityId || '',
        days: days.toString(),
      },
    });

    await this.prisma.payment.create({
      data: {
        masterId: master.id,
        userId,
        amount: totalAmount,
        currency: 'MDL',
        tariffType: 'BASIC',
        stripeSession: session.id,
        status: 'PENDING',
        metadata: {
          type: 'pin',
          pinType,
          categoryId: categoryId || null,
          cityId: cityId || null,
          days,
        } as Prisma.InputJsonValue,
      },
    });

    return { url: session.url, sessionId: session.id };
  }

  /**
   * Создать сессию оплаты за дополнительные фото
   * @param dto Пакет фото и ID мастера
   * @param userId ID пользователя (владельца)
   */
  async createExtraPhotosCheckout(
    dto: CreateExtraPhotosPaymentDto,
    userId: string,
  ) {
    const { masterId, package: photoPackage } = dto;
    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
    });
    if (!master) throw new NotFoundException('Master not found');
    if (master.userId !== userId)
      throw new BadRequestException('Unauthorized payment');

    const prices: Record<ExtraPhotosPackage, number> = {
      [ExtraPhotosPackage.FIVE]: 50,
      [ExtraPhotosPackage.TEN]: 90,
    };
    const amount = prices[photoPackage];

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'mdl',
            product_data: {
              name: `${photoPackage} фото`,
              description: `Доп. фото для профиля`,
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${this.configService.get('frontendUrl')}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('frontendUrl')}/cancel`,
      metadata: {
        masterId,
        paymentType: 'EXTRA_PHOTOS',
        photoPackage: photoPackage.toString(),
      },
    });

    await this.prisma.payment.create({
      data: {
        masterId,
        userId,
        amount,
        currency: 'MDL',
        tariffType: 'BASIC',
        stripeSession: session.id,
        status: 'PENDING',
        metadata: {
          paymentType: 'EXTRA_PHOTOS',
          photoPackage,
        } as Prisma.InputJsonValue,
      },
    });

    return { url: session.url, sessionId: session.id };
  }

  /**
   * Создать сессию оплаты за премиум лид (для клиентов)
   * @param dto MasterId и сумма лида
   * @param userId ID клиента (если авторизован)
   */
  async createPremiumLeadCheckout(
    dto: CreatePremiumLeadPaymentDto,
    userId?: string,
  ) {
    const { masterId, amount } = dto;
    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
    });
    if (!master) throw new NotFoundException('Master not found');

    const platformFee = Math.round(amount * 0.25);
    const masterAmount = amount - platformFee;

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'mdl',
            product_data: {
              name: 'Приоритетный лид',
              description: `Мастер получит ${masterAmount} MDL`,
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${this.configService.get('frontendUrl')}/leads/premium-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('frontendUrl')}/leads/premium-cancel`,
      metadata: {
        masterId,
        paymentType: 'PREMIUM_LEAD',
        amount: amount.toString(),
        platformFee: platformFee.toString(),
        masterAmount: masterAmount.toString(),
        userId: userId || 'anonymous',
      },
    });

    await this.prisma.payment.create({
      data: {
        masterId,
        userId: userId || master.userId,
        amount,
        currency: 'MDL',
        tariffType: 'BASIC',
        stripeSession: session.id,
        status: 'PENDING',
        metadata: {
          paymentType: 'PREMIUM_LEAD',
          platformFee,
          masterAmount,
        } as Prisma.InputJsonValue,
      },
    });

    return {
      url: session.url,
      sessionId: session.id,
      platformFee,
      masterAmount,
    };
  }

  // Вспомогательные методы
  private async getPriceId(tariffType: TariffType): Promise<string> {
    try {
      const tariff = await this.tariffsService.findByType(tariffType);
      if (tariff.stripePriceId) return tariff.stripePriceId;
    } catch {
      // Fallback to config prices
    }
    const configPrices = {
      BASIC: this.configService.get<string>('stripe.priceBasic'),
      VIP: this.configService.get<string>('stripe.priceVip'),
      PREMIUM: this.configService.get<string>('stripe.pricePremium'),
    };
    return configPrices[tariffType] || '';
  }

  private async getAmount(tariffType: TariffType): Promise<number> {
    try {
      const tariff = await this.tariffsService.findByType(tariffType);
      return Number(tariff.amount);
    } catch {
      return { BASIC: 299, VIP: 999, PREMIUM: 1999 }[tariffType] || 0;
    }
  }

  private async getDays(tariffType: TariffType): Promise<number> {
    try {
      const tariff = await this.tariffsService.findByType(tariffType);
      return tariff.days;
    } catch {
      return 30;
    }
  }

  // Для координатора: доступ к Stripe для проверки подписей
  getStripeInstance() {
    return this.stripe;
  }
}
