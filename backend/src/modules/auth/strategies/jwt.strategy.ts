import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../shared/database/prisma.service';
import { CacheService } from '../../shared/cache/cache.service';

/**
 * Стратегия аутентификации на основе JWT токенов.
 * Использует CacheService для быстрой проверки статуса пользователя (бан, верификация)
 * без постоянных обращений к базе данных.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('jwt.accessSecret'),
    });
  }

  /**
   * Валидация токена и извлечение данных пользователя.
   * Сначала ищет пользователя в кэше, если не находит - запрашивает в БД и кэширует.
   */
  async validate(payload: any) {
    const userId = payload.sub;
    const cacheKey = this.cache.keys.userMasterProfile(userId);

    // Проверка в кэше
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      if (cached.isBanned) {
        throw new UnauthorizedException('Ваш аккаунт заблокирован');
      }

      // Если в кэше неполные данные, сбрасываем его
      if (!('phoneVerified' in cached) || !('isVerified' in cached)) {
        await this.cache.del(cacheKey);
      } else {
        return {
          id: cached.id,
          email: cached.email,
          phone: cached.phone,
          role: cached.role,
          phoneVerified: cached.phoneVerified === true,
          isVerified: cached.isVerified === true,
          masterProfile: cached.masterProfile,
        };
      }
    }

    // Если в кэше нет - идем в БД
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { masterProfile: true },
    });

    if (!user || user.isBanned) {
      throw new UnauthorizedException(
        user?.isBanned ? 'Ваш аккаунт заблокирован' : 'Пользователь не найден',
      );
    }

    const result = {
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      phoneVerified: user.phoneVerified ?? false,
      isVerified: user.isVerified ?? false,
      masterProfile: user.masterProfile,
      isBanned: user.isBanned,
    };

    // Сохраняем в кэш на 15 минут
    await this.cache.set(cacheKey, result, this.cache.ttl.userProfile);

    return {
      id: result.id,
      email: result.email,
      phone: result.phone,
      role: result.role,
      phoneVerified: result.phoneVerified,
      isVerified: result.isVerified,
      masterProfile: result.masterProfile,
    };
  }
}
