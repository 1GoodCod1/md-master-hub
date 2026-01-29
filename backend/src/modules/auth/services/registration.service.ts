import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../shared/database/prisma.service';
import { RegisterDto } from '../dto/register.dto';
import { TokenService } from './token.service';

@Injectable()
export class RegistrationService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly tokenService: TokenService,
    ) { }

    /**
     * Главный метод регистрации (оркестратор)
     */
    async register(registerDto: RegisterDto) {
        // 1. Валидация входных данных
        this.validateInput(registerDto);

        // 2. Проверка на уникальность (email/phone)
        await this.ensureUserUnique(registerDto.email, registerDto.phone);

        // 3. Хеширование пароля
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        let user;
        let master;

        if (registerDto.role === 'MASTER') {
            // 4. Подготовка данных для мастера (поиск сущностей)
            const { cityId, categoryId } = await this.prepareMasterRequiredData(registerDto.city!, registerDto.category!);

            // 5-7. Создание профилей в транзакции
            const result = await this.prisma.$transaction(async (tx) => {
                const newUser = await tx.user.create({
                    data: {
                        email: registerDto.email,
                        phone: registerDto.phone,
                        password: hashedPassword,
                        role: 'MASTER',
                        isVerified: false,
                    },
                });

                const slug = await this.generateSlug(tx, registerDto.firstName!, registerDto.lastName!);

                // Проверяем, является ли этот мастер одним из первых 50
                const mastersCount = await tx.master.count();
                const isEarlyBird = mastersCount < 50;

                // Для Early Bird мастеров устанавливаем дату окончания тарифа в далекое будущее
                const farFutureDate = isEarlyBird 
                    ? new Date('2099-12-31T23:59:59.999Z') 
                    : undefined;

                const newMaster = await tx.master.create({
                    data: {
                        userId: newUser.id,
                        firstName: registerDto.firstName!,
                        lastName: registerDto.lastName!,
                        slug,
                        cityId,
                        categoryId,
                        description: registerDto.description || null,
                        rating: 0,
                        totalReviews: 0,
                        experienceYears: 0,
                        tariffType: isEarlyBird ? 'PREMIUM' : 'BASIC',
                        tariffExpiresAt: farFutureDate,
                        lifetimePremium: isEarlyBird,
                        isFeatured: true,
                        views: 0,
                        leadsCount: 0,
                    },
                });

                return { user: newUser, master: newMaster };
            });

            user = result.user;
            master = result.master;
        } else {
            // Регистрация обычного клиента
            user = await this.prisma.user.create({
                data: {
                    email: registerDto.email,
                    phone: registerDto.phone,
                    password: hashedPassword,
                    role: 'CLIENT',
                    isVerified: false,
                },
            });
        }

        // 8. Генерация токенов и финальный ответ
        return this.assembleResponse(user, master, registerDto.city, registerDto.category);
    }

    // ==================== Вспомогательные методы (Private) ====================

    private validateInput(dto: RegisterDto) {
        const { role = 'CLIENT', city, category, firstName, lastName } = dto;

        if (role !== 'MASTER' && role !== 'CLIENT') {
            throw new BadRequestException('Only MASTER or CLIENT registration is allowed');
        }

        if (role === 'MASTER' && (!city || !category || !firstName || !lastName)) {
            throw new BadRequestException('For MASTER registration: city, category, firstName, and lastName are required');
        }
    }

    private async ensureUserUnique(email: string, phone: string) {
        const existingUser = await this.prisma.user.findFirst({
            where: { OR: [{ email }, { phone }] },
        });

        if (existingUser) {
            throw new ConflictException('User with this email or phone already exists');
        }
    }

    private async prepareMasterRequiredData(citySlugOrName: string, categorySlugOrName: string) {
        const [foundCity, foundCategory] = await Promise.all([
            this.prisma.city.findFirst({
                where: {
                    isActive: true,
                    OR: [
                        { slug: { equals: citySlugOrName, mode: 'insensitive' } },
                        { name: { equals: citySlugOrName, mode: 'insensitive' } },
                    ],
                },
            }),
            this.prisma.category.findFirst({
                where: {
                    isActive: true,
                    OR: [
                        { slug: { equals: categorySlugOrName, mode: 'insensitive' } },
                        { name: { equals: categorySlugOrName, mode: 'insensitive' } },
                    ],
                },
            }),
        ]);

        if (!foundCity) throw new BadRequestException(`City "${citySlugOrName}" not found.`);
        if (!foundCategory) throw new BadRequestException(`Category "${categorySlugOrName}" not found.`);

        return { cityId: foundCity.id, categoryId: foundCategory.id };
    }

    private async generateSlug(tx: any, firstName: string, lastName: string): Promise<string> {
        const { generateUniqueSlug } = await import('../../shared/utils/slug.js');
        const fullName = `${firstName} ${lastName}`.trim();

        const masters = await tx.master.findMany({
            select: { slug: true },
        });
        const existingSlugs = masters.map((m: any) => m.slug);

        return generateUniqueSlug(fullName, existingSlugs);
    }

    private async assembleResponse(user: any, master: any, city?: string, category?: string) {
        const accessToken = this.tokenService.generateAccessToken(user);
        const refreshToken = await this.tokenService.generateRefreshToken(user.id);

        if (user.role === 'MASTER') {
            return {
                message: 'Registration successful. Please wait for admin verification.',
                userId: user.id,
                masterId: master.id,
                accessToken,
                refreshToken,
                user: {
                    id: user.id,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    isVerified: user.isVerified,
                    masterProfile: {
                        id: master.id,
                        firstName: master.firstName,
                        lastName: master.lastName,
                        city,
                        category,
                    },
                },
            };
        }

        return {
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
            },
            accessToken,
            refreshToken,
        };
    }

    async getRegistrationOptions() {
        const [cities, categories] = await Promise.all([
            this.prisma.city.findMany({
                where: { isActive: true },
                select: { name: true, slug: true },
                orderBy: { name: 'asc' },
            }),
            this.prisma.category.findMany({
                where: { isActive: true },
                select: { name: true, slug: true, icon: true },
                orderBy: { sortOrder: 'asc' },
            }),
        ]);

        return {
            cities: cities.map(city => ({ name: city.name, slug: city.slug, value: city.slug })),
            categories: categories.map(cat => ({
                name: cat.name,
                slug: cat.slug,
                icon: cat.icon,
                value: cat.slug,
            })),
        };
    }
}
