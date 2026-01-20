import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { CacheService } from '../../../shared/cache/cache.service';

/**
 * Сервис для управления пользователями в админке
 */
@Injectable()
export class AdminUsersService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly cache: CacheService,
    ) { }

    async getUsers(filters?: {
        role?: string;
        verified?: string | boolean;
        banned?: string | boolean;
        page?: number;
        limit?: number;
    }) {
        const { role, verified, banned, page = 1, limit = 20 } = filters || {};

        let verifiedBoolean: boolean | undefined;
        if (verified !== undefined && verified !== null) {
            if (typeof verified === 'string') {
                verifiedBoolean = verified === 'true';
            } else {
                verifiedBoolean = verified as boolean;
            }
        }

        let bannedBoolean: boolean | undefined;
        if (banned !== undefined && banned !== null) {
            if (typeof banned === 'string') {
                bannedBoolean = banned === 'true';
            } else {
                bannedBoolean = banned as boolean;
            }
        }
        const pageNumber = Number(page) || 1;
        const limitNumber = Number(limit) || 20;

        const skip = (pageNumber - 1) * limitNumber;

        const where: any = {};
        if (role) where.role = role;
        if (verifiedBoolean !== undefined) where.isVerified = verifiedBoolean;
        if (bannedBoolean !== undefined) where.isBanned = bannedBoolean;

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                select: {
                    id: true,
                    email: true,
                    phone: true,
                    role: true,
                    isVerified: true,
                    isBanned: true,
                    lastLoginAt: true,
                    createdAt: true,
                    avatarFile: {
                        select: {
                            id: true,
                            path: true,
                            filename: true,
                        },
                    },
                    masterProfile: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatarFile: {
                                select: {
                                    id: true,
                                    path: true,
                                    filename: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limitNumber,
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limitNumber),
            },
        };
    }

    async updateUser(userId: string, data: {
        isVerified?: boolean;
        isBanned?: boolean;
        role?: string;
    }) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const updateData: any = {};
        if (data.isVerified !== undefined) updateData.isVerified = data.isVerified;
        if (data.isBanned !== undefined) updateData.isBanned = data.isBanned;
        if (data.role !== undefined) {
            updateData.role = data.role as any;
        }

        const updated = await this.prisma.user.update({
            where: { id: userId },
            data: updateData,
        });
        if (Object.keys(updateData).length > 0) {
            await this.cache.del(this.cache.keys.userMasterProfile(userId));
            await this.cache.del(this.cache.keys.userProfile(userId));
        }
        return updated;
    }

    async getRecentUsers(limit: number = 10) {
        return this.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                phone: true,
                role: true,
                isVerified: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
}
