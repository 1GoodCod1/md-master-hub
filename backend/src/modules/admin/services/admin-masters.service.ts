import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

/**
 * Сервис для управления мастерами в админке
 */
@Injectable()
export class AdminMastersService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    async getMasters(filters?: {
        verified?: boolean;
        featured?: boolean;
        tariff?: string;
        page?: number;
        limit?: number;
    }) {
        const { verified, featured, tariff, page = 1, limit = 20 } = filters || {};
        const skip = (page - 1) * limit;

        const where: any = {
            user: {
                isBanned: false,
            },
        };

        if (verified !== undefined) {
            where.user.isVerified = verified;
        }
        if (featured !== undefined) where.isFeatured = featured;
        if (tariff) where.tariffType = tariff;

        const [masters, total] = await Promise.all([
            this.prisma.master.findMany({
                where,
                include: {
                    user: {
                        select: {
                            email: true,
                            phone: true,
                            isVerified: true,
                        },
                    },
                    category: true,
                    city: true,
                    _count: {
                        select: {
                            leads: true,
                            reviews: {
                                where: { status: 'VISIBLE' },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.master.count({ where }),
        ]);

        // Добавляем информацию о lifetimePremium в ответ
        const mastersWithLifetime = masters.map(master => ({
            ...master,
            lifetimePremium: master.lifetimePremium,
        }));

        return {
            masters: mastersWithLifetime,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async updateMaster(masterId: string, data: {
        isFeatured?: boolean;
        tariffType?: string;
    }) {
        const master = await this.prisma.master.findUnique({
            where: { id: masterId },
        });

        if (!master) {
            throw new NotFoundException('Master not found');
        }

        const updateData: any = {};
        if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;
        if (data.tariffType !== undefined) {
            updateData.tariffType = data.tariffType as any;
        }

        return this.prisma.master.update({
            where: { id: masterId },
            data: updateData,
        });
    }

    async getRecentMasters(limit: number = 10) {
        return this.prisma.master.findMany({
            include: {
                user: {
                    select: {
                        email: true,
                        phone: true,
                    },
                },
                category: true,
                city: true,
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
}
