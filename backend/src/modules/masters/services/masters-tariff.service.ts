import { Injectable, NotFoundException } from '@nestjs/common';
import { TariffType } from '@prisma/client';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class MastersTariffService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    async getTariff(userId: string) {
        const master = await this.prisma.master.findUnique({
            where: { userId },
            select: {
                tariffType: true,
                tariffExpiresAt: true,
                lifetimePremium: true,
                pendingUpgradeTo: true,
                pendingUpgradeCreatedAt: true,
                payments: {
                    where: { status: 'SUCCESS' },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
        });

        if (!master) {
            throw new NotFoundException('Master not found');
        }

        const isExpired = master.tariffExpiresAt && master.tariffExpiresAt < new Date();

        // Проверяем таймаут pending upgrade (12 часов)
        let pendingUpgrade: {
            to: NonNullable<typeof master.pendingUpgradeTo>;
            createdAt: Date;
            expiresAt: Date;
            hoursRemaining: number;
        } | null = null;
        if (master.pendingUpgradeTo && master.pendingUpgradeCreatedAt) {
            const hoursSinceCreation = (Date.now() - master.pendingUpgradeCreatedAt.getTime()) / (1000 * 60 * 60);
            if (hoursSinceCreation <= 12) {
                pendingUpgrade = {
                    to: master.pendingUpgradeTo,
                    createdAt: master.pendingUpgradeCreatedAt,
                    expiresAt: new Date(master.pendingUpgradeCreatedAt.getTime() + 12 * 60 * 60 * 1000),
                    hoursRemaining: Math.max(0, 12 - hoursSinceCreation),
                };
            }
        }

        return {
            tariffType: master.tariffType,
            tariffExpiresAt: master.tariffExpiresAt,
            lifetimePremium: master.lifetimePremium,
            isExpired: master.lifetimePremium ? false : isExpired,
            pendingUpgrade,
            lastPayment: master.payments[0] || null,
        };
    }

    async updateTariff(masterId: string, tariffTypeStr: string, days: number, onCacheInvalidate?: (masterId: string, slug: string | null) => Promise<void>) {
        // Проверяем, есть ли у мастера пожизненный премиум
        const existingMaster = await this.prisma.master.findUnique({
            where: { id: masterId },
            select: { lifetimePremium: true, slug: true },
        });

        // Если у мастера пожизненный премиум, не обновляем тариф
        if (existingMaster?.lifetimePremium) {
            return existingMaster;
        }

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + days);

        // Конвертируем строку в enum TariffType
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
                isFeatured: tariffType === TariffType.VIP || tariffType === TariffType.PREMIUM,
            },
        });

        // Инвалидируем кеш (тариф влияет на поиск и сортировку)
        if (onCacheInvalidate) {
            await onCacheInvalidate(masterId, master.slug);
        }

        return master;
    }
}
