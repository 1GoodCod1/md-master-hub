import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { CacheService } from '../../../shared/cache/cache.service';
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

        const updated = await this.prisma.lead.update({
            where: { id: leadId },
            data: {
                status: updateDto.status,
                updatedAt: new Date(),
            },
        });

        await this.cache.invalidate(`cache:master:${lead.masterId}:leads:*`);
        await this.cache.del(this.cache.keys.masterStats(lead.masterId));

        return updated;
    }
}
