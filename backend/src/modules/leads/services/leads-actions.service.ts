import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';
import { UpdateLeadStatusDto } from '../dto/update-lead-status.dto';

/**
 * Сервис для управления состоянием лидов (Action-часть)
 */
@Injectable()
export class LeadsActionsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    /**
     * Обновление статуса лида
     */
    async updateStatus(leadId: string, authUser: any, updateDto: UpdateLeadStatusDto) {
        const masterId = authUser.masterProfile?.id;
        if (!masterId && authUser.role !== 'ADMIN') {
            throw new BadRequestException('Master profile not found');
        }

        const lead = await this.prisma.lead.findUnique({
            where: { id: leadId },
        });

        if (!lead) {
            throw new NotFoundException('Lead not found');
        }

        if (authUser.role !== 'ADMIN' && lead.masterId !== masterId) {
            throw new ForbiddenException('You can only update your own leads');
        }

        const oldStatus = lead.status;
        const newStatus = updateDto.status;

        const updated = await this.prisma.lead.update({
            where: { id: leadId },
            data: {
                status: newStatus,
                updatedAt: new Date(),
            },
        });

        // Обновление счётчика активных лидов при закрытии
        if (oldStatus !== 'CLOSED' && newStatus === 'CLOSED') {
            const master = await this.prisma.master.findUnique({
                where: { id: lead.masterId },
                select: {
                    id: true,
                    currentActiveLeads: true,
                    maxActiveLeads: true,
                    availabilityStatus: true,
                },
            });

            if (master && master.currentActiveLeads > 0) {
                const updatedMaster = await this.prisma.master.update({
                    where: { id: lead.masterId },
                    data: {
                        currentActiveLeads: {
                            decrement: 1,
                        },
                    },
                    select: {
                        currentActiveLeads: true,
                        maxActiveLeads: true,
                        availabilityStatus: true,
                    },
                });

                // Автоматически установить статус AVAILABLE если был BUSY и освободилось место
                if (updatedMaster.availabilityStatus === 'BUSY' && 
                    updatedMaster.currentActiveLeads < updatedMaster.maxActiveLeads) {
                    await this.prisma.master.update({
                        where: { id: lead.masterId },
                        data: {
                            availabilityStatus: 'AVAILABLE',
                        },
                    });

                    // Отправка уведомлений подписчикам
                    this.notifySubscribersAboutAvailability(lead.masterId);
                }
            }
        }

        await this.cache.invalidate(`cache:master:${lead.masterId}:leads:*`);
        await this.cache.del(this.cache.keys.masterStats(lead.masterId));

        return updated;
    }

    /**
     * Уведомление подписчиков о доступности мастера
     */
    private async notifySubscribersAboutAvailability(masterId: string) {
        try {
            // Получаем подписчиков которым ещё не отправляли уведомления
            const subscriptions = await this.prisma.masterAvailabilitySubscription.findMany({
                where: {
                    masterId,
                    notifiedAt: null,
                },
                include: {
                    client: true,
                },
            });

            if (subscriptions.length === 0) return;

            // Отправляем уведомления (можно через queue для масштабирования)
            for (const subscription of subscriptions) {
                // TODO: Отправить push/email/sms уведомление
                await this.prisma.notification.create({
                    data: {
                        userId: subscription.clientId,
                        type: 'push',
                        title: 'Master is now available',
                        message: `The master you're interested in is now available to accept leads!`,
                        metadata: {
                            masterId,
                            subscriptionId: subscription.id,
                        },
                    },
                });

                // Обновляем время уведомления
                await this.prisma.masterAvailabilitySubscription.update({
                    where: { id: subscription.id },
                    data: { notifiedAt: new Date() },
                });
            }
        } catch (error) {
            console.error('Error notifying subscribers:', error);
        }
    }
}
