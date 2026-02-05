import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';
import { decodeId } from '../../shared/utils/id-encoder';

/**
 * Сервис для получения данных по лидам (Query-часть)
 */
@Injectable()
export class LeadsQueryService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    /**
     * Получение всех лидов в зависимости от роли
     */
    async findAll(authUser: any, status?: string) {
        if (authUser.role === 'CLIENT') {
            const userId = authUser.id;
            const phone = authUser.phone || '';
            return this.findAllForClient(userId, phone, status);
        }

        const masterId = authUser.masterProfile?.id;
        if (!masterId && authUser.role !== 'ADMIN') {
            throw new BadRequestException('Master profile not found');
        }

        return this.findAllForMaster(masterId, status);
    }

    private async findAllForMaster(masterId: string, status?: string) {
        const cacheKey = this.cache.keys.masterLeads(masterId, status || null, 1);

        return this.cache.getOrSet(
            cacheKey,
            async () => {
                const where: any = { masterId };
                if (status) where.status = status;

                return this.prisma.lead.findMany({
                    where,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        files: {
                            include: {
                                file: { select: { id: true, path: true, mimetype: true, filename: true } },
                            },
                        },
                        master: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                slug: true,
                                category: { select: { id: true, name: true } },
                                city: { select: { id: true, name: true } },
                            },
                        },
                    },
                });
            },
            this.cache.ttl.leads,
        );
    }

    private async findAllForClient(userId: string, clientPhone: string, status?: string) {
        const where: any = {
            OR: [
                { clientId: userId },
                { clientPhone },
            ],
        };
        if (status) where.status = status;

        return this.prisma.lead.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                files: {
                    include: {
                        file: { select: { id: true, path: true, mimetype: true, filename: true } },
                    },
                },
                master: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        slug: true,
                        category: { select: { id: true, name: true } },
                        city: { select: { id: true, name: true } },
                        user: { select: { phone: true, email: true } },
                    },
                },
            },
        });
    }

    /**
     * Получение одного лида
     */
    async findOne(idOrEncoded: string, authUser: any) {
        const decodedId = decodeId(idOrEncoded);
        const leadId = decodedId || idOrEncoded;

        const masterId = authUser.masterProfile?.id;
        if (!masterId && authUser.role !== 'ADMIN') {
            throw new BadRequestException('Master profile not found');
        }

        const lead = await this.prisma.lead.findUnique({
            where: { id: leadId },
            include: {
                files: {
                    include: {
                        file: { select: { id: true, path: true, mimetype: true, filename: true } },
                    },
                },
                client: { select: { firstName: true, lastName: true } },
            },
        });

        if (!lead) throw new NotFoundException('Lead not found');

        if (authUser.role !== 'ADMIN' && lead.masterId !== masterId) {
            throw new ForbiddenException('Access denied');
        }

        return lead;
    }

    /**
     * Статистика лидов
     */
    async getStats(authUser: any) {
        const masterId = authUser.masterProfile?.id;
        if (!masterId) {
            throw new BadRequestException('Master profile not found');
        }

        const [total, newLeads, inProgress, closed, spam] = await Promise.all([
            this.prisma.lead.count({ where: { masterId } }),
            this.prisma.lead.count({ where: { masterId, status: 'NEW' } }),
            this.prisma.lead.count({ where: { masterId, status: 'IN_PROGRESS' } }),
            this.prisma.lead.count({ where: { masterId, status: 'CLOSED' } }),
            this.prisma.lead.count({ where: { masterId, status: 'SPAM' } }),
        ]);

        return {
            total,
            byStatus: { newLeads, inProgress, closed, spam },
        };
    }
}
