import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

/**
 * Сервис для управления платежами в админке
 */
@Injectable()
export class AdminPaymentsService {
    constructor(private readonly prisma: PrismaService) { }

    async getPayments(filters?: {
        status?: string;
        page?: number;
        limit?: number;
    }) {
        const { status, page = 1, limit = 50 } = filters || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (status) where.status = status;

        const [payments, total] = await Promise.all([
            this.prisma.payment.findMany({
                where,
                include: {
                    master: {
                        select: {
                            firstName: true,
                            lastName: true,
                        },
                    },
                    user: {
                        select: {
                            email: true,
                            phone: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.payment.count({ where }),
        ]);

        return {
            payments,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async getRecentPayments(limit: number = 10) {
        return this.prisma.payment.findMany({
            include: {
                master: {
                    select: {
                        firstName: true,
                        lastName: true,
                    },
                },
                user: {
                    select: {
                        email: true,
                        phone: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
}
