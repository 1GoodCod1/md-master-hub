import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class LeadsValidationService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Сброс счетчика лидов за день если прошло больше суток
     */
    private async resetDailyLeadsCounterIfNeeded(master: any) {
        const now = new Date();
        const lastReset = master.lastLeadsResetAt ? new Date(master.lastLeadsResetAt) : null;
        
        if (!lastReset || (now.getTime() - lastReset.getTime()) >= 24 * 60 * 60 * 1000) {
            await this.prisma.master.update({
                where: { id: master.id },
                data: {
                    currentLeadsToday: 0,
                    lastLeadsResetAt: now,
                },
            });
            master.currentLeadsToday = 0;
            master.lastLeadsResetAt = now;
        }
    }

    /**
     * Полная валидация перед созданием лида
     */
    async validateCreate(masterId: string, authUser?: any, fileIds?: string[]) {
        const master = await this.prisma.master.findUnique({
            where: { id: masterId },
            include: { user: true },
        });

        if (!master) {
            throw new NotFoundException('Master not found');
        }

        if (authUser?.id && master.userId === authUser.id) {
            throw new BadRequestException('You cannot send a lead to yourself');
        }

        // Ролевая проверка — только авторизованные клиенты
        if (!authUser || authUser.role !== 'CLIENT') {
            throw new ForbiddenException('Only authorized clients can create leads. Please register or log in.');
        }

        // Проверка верификации телефона
        if (authUser?.role === 'CLIENT' && !authUser.phoneVerified) {
            throw new ForbiddenException('Phone verification required to create leads. Please verify your phone number first.');
        }

        // Проверка статуса доступности мастера
        if (master.availabilityStatus === 'BUSY' || master.availabilityStatus === 'OFFLINE') {
            throw new BadRequestException('Master is currently unavailable and cannot accept new leads. Please try again later or subscribe to notifications.');
        }

        // Проверка лимита активных лидов
        if (master.currentActiveLeads >= master.maxActiveLeads) {
            throw new BadRequestException(`Master has reached the maximum number of active leads (${master.maxActiveLeads}). Please wait or subscribe to get notified when available.`);
        }

        // Сброс счетчика лидов за день если нужно
        await this.resetDailyLeadsCounterIfNeeded(master);

        // Проверка лимита лидов за день
        if (master.maxLeadsPerDay !== null && master.currentLeadsToday >= master.maxLeadsPerDay) {
            throw new BadRequestException(`Master has reached the daily limit of ${master.maxLeadsPerDay} leads. Please try again tomorrow.`);
        }

        // Валидация файлов
        if (fileIds?.length) {
            if (fileIds.length > 10) {
                throw new BadRequestException('Maximum 10 files allowed');
            }

            const files = await this.prisma.file.findMany({ where: { id: { in: fileIds } } });
            if (files.length !== fileIds.length) {
                throw new BadRequestException('Some files were not found');
            }

            // IDOR: проверка принадлежности файлов
            const allowedUploadedById = authUser?.id ?? null;
            const notOwned = files.find((f) => f.uploadedById !== allowedUploadedById);
            if (notOwned) {
                throw new BadRequestException('Some files do not belong to you and cannot be attached to the lead');
            }
        }

        return master;
    }
}
