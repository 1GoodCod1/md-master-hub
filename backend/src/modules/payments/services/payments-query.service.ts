import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class PaymentsQueryService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Получить список платежей мастера
     * @param masterId ID мастера
     */
    async getPaymentsForMaster(masterId: string) {
        return this.prisma.payment.findMany({
            where: { masterId },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Получить статистику платежей мастера
     * @param masterId ID мастера
     */
    async getPaymentStats(masterId: string) {
        const [totalPayments, totalRevenue, recentPayments] = await Promise.all([
            this.prisma.payment.count({ where: { masterId, status: 'SUCCESS' } }),
            this.prisma.payment.aggregate({
                where: { masterId, status: 'SUCCESS' },
                _sum: { amount: true },
            }),
            this.prisma.payment.findMany({
                where: { masterId },
                orderBy: { createdAt: 'desc' },
                take: 5,
            }),
        ]);

        return {
            totalPayments,
            totalRevenue: totalRevenue._sum.amount || 0,
            recentPayments,
        };
    }

    /**
     * Проверить статус платежа за премиум-лид
     * @param sessionId ID сессии Stripe
     */
    async checkPremiumLeadPayment(sessionId: string) {
        const payment = await this.prisma.payment.findFirst({
            where: {
                stripeSession: sessionId,
                metadata: {
                    path: ['paymentType'],
                    equals: 'PREMIUM_LEAD',
                } as any,
            },
        });

        if (!payment) throw new NotFoundException('Premium lead payment not found');

        return {
            paymentId: payment.id,
            masterId: payment.masterId,
            status: payment.status,
            isPremium: true,
            amount: payment.amount,
        };
    }
}
