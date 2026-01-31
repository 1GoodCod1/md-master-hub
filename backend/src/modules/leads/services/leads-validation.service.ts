import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class LeadsValidationService {
    constructor(private readonly prisma: PrismaService) { }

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
