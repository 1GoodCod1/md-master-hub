import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

/**
 * Сервис для управления лидами в админке
 */
@Injectable()
export class AdminLeadsService {
    constructor(private readonly prisma: PrismaService) { }

    async getLeads(filters?: {
        status?: string;
        dateFrom?: Date;
        dateTo?: Date;
        page?: number;
        limit?: number;
    }) {
        const { status, dateFrom, dateTo, page = 1, limit = 50 } = filters || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (status) where.status = status;
        if (dateFrom || dateTo) {
            where.createdAt = {};
            if (dateFrom) where.createdAt.gte = dateFrom;
            if (dateTo) where.createdAt.lte = dateTo;
        }

        const [leads, total] = await Promise.all([
            this.prisma.lead.findMany({
                where,
                include: {
                    master: {
                        select: {
                            firstName: true,
                            lastName: true,
                            user: {
                                select: {
                                    phone: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.lead.count({ where }),
        ]);

        return {
            leads,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async getRecentLeads(limit: number = 10) {
        return this.prisma.lead.findMany({
            include: {
                master: {
                    select: {
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
}
