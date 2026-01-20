import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

/**
 * Сервис для управления отзывами в админке
 */
@Injectable()
export class AdminReviewsService {
    constructor(private readonly prisma: PrismaService) { }

    async getReviews(filters?: {
        status?: string;
        page?: number;
        limit?: number;
    }) {
        const { status, page = 1, limit = 50 } = filters || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (status) where.status = status;

        const [reviews, total] = await Promise.all([
            this.prisma.review.findMany({
                where,
                include: {
                    master: {
                        select: {
                            firstName: true,
                            lastName: true,
                        },
                    },
                    reviewFiles: {
                        include: {
                            file: {
                                select: { id: true, path: true, filename: true, mimetype: true },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.review.count({ where }),
        ]);

        return {
            reviews,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async moderateReview(reviewId: string, status: string, reason?: string) {
        const review = await this.prisma.review.findUnique({
            where: { id: reviewId },
        });

        if (!review) {
            throw new NotFoundException('Review not found');
        }

        return this.prisma.review.update({
            where: { id: reviewId },
            data: {
                status: status as any,
                moderatedBy: 'admin',
                moderatedAt: new Date(),
            },
        });
    }
}
