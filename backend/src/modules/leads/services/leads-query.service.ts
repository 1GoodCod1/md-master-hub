import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { LeadStatus, type Prisma } from '@prisma/client';
import { PrismaService } from '../../shared/database/prisma.service';
import type { JwtUser } from '../../../common/interfaces/jwt-user.interface';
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
  ) {}

  /**
   * Получение всех лидов в зависимости от роли
   */
  async findAll(authUser: JwtUser, status?: string) {
    if (authUser.role === 'CLIENT') {
      const userId = authUser.id;
      const phone = authUser.phone || '';
      return this.findAllForClient(userId, phone, status);
    }

    const masterId = authUser.masterProfile?.id;
    if (!masterId) {
      throw new BadRequestException('Master profile not found');
    }

    return this.findAllForMaster(masterId, status);
  }

  private async findAllForMaster(masterId: string, status?: string) {
    const cacheKey = this.cache.keys.masterLeads(masterId, status || null, 1);

    return this.cache.getOrSet(
      cacheKey,
      async () => {
        const where: Prisma.LeadWhereInput = { masterId };
        if (status) where.status = status as LeadStatus;

        return this.prisma.lead.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          include: {
            files: {
              include: {
                file: {
                  select: {
                    id: true,
                    path: true,
                    mimetype: true,
                    filename: true,
                  },
                },
              },
            },
            master: {
              select: {
                id: true,
                slug: true,
                user: { select: { firstName: true, lastName: true } },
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

  private async findAllForClient(
    userId: string,
    clientPhone: string,
    status?: string,
  ) {
    const where: Prisma.LeadWhereInput = {
      OR: [{ clientId: userId }, { clientPhone }],
    };
    if (status) where.status = status as LeadStatus;

    return this.prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        files: {
          include: {
            file: {
              select: { id: true, path: true, mimetype: true, filename: true },
            },
          },
        },
        master: {
          select: {
            id: true,
            slug: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                phone: true,
                email: true,
              },
            },
            category: { select: { id: true, name: true } },
            city: { select: { id: true, name: true } },
          },
        },
      },
    });
  }

  /**
   * Получение одного лида (MASTER/ADMIN: свой/любой; CLIENT: только свой по clientId)
   */
  async findOne(idOrEncoded: string, authUser: JwtUser) {
    const decodedId = decodeId(idOrEncoded);
    const leadId = decodedId || idOrEncoded;

    const masterId = authUser.masterProfile?.id;

    const lead = await this.prisma.lead.findUnique({
      where: { id: leadId },
      include: {
        files: {
          include: {
            file: {
              select: { id: true, path: true, mimetype: true, filename: true },
            },
          },
        },
        client: { select: { firstName: true, lastName: true } },
        master: {
          select: {
            id: true,
            slug: true,
            user: { select: { firstName: true, lastName: true } },
            category: { select: { id: true, name: true } },
            city: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!lead) throw new NotFoundException('Lead not found');

    if (authUser.role === 'ADMIN') return lead;
    if (authUser.role === 'CLIENT') {
      if (lead.clientId !== authUser.id) {
        throw new ForbiddenException('Access denied');
      }
      return lead;
    }
    if (authUser.role === 'MASTER') {
      if (!masterId) {
        throw new BadRequestException('Master profile not found');
      }
      if (lead.masterId !== masterId) {
        throw new ForbiddenException('Access denied');
      }
      return lead;
    }

    throw new ForbiddenException('Access denied');
  }

  /**
   * Статистика лидов
   */
  async getStats(authUser: JwtUser) {
    const masterId = authUser.masterProfile?.id;
    if (!masterId) {
      throw new BadRequestException('Master profile not found');
    }

    const [total, newLeads, inProgress, closed, spam] = await Promise.all([
      this.prisma.lead.count({ where: { masterId } }),
      this.prisma.lead.count({ where: { masterId, status: 'NEW' } }),
      this.prisma.lead.count({ where: { masterId, status: 'IN_PROGRESS' } }),
      this.prisma.lead.count({
        where: { masterId, status: LeadStatus.CLOSED },
      }),
      this.prisma.lead.count({ where: { masterId, status: 'SPAM' } }),
    ]);

    return {
      total,
      byStatus: { newLeads, inProgress, closed, spam },
    };
  }
}
