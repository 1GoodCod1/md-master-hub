import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../shared/redis/redis.service';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class WebsocketConnectionService implements OnModuleDestroy {
    private readonly logger = new Logger(WebsocketConnectionService.name);
    private userConnections = new Map<string, string[]>(); // userId -> socketIds

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly redis: RedisService,
        private readonly prisma: PrismaService,
    ) { }

    /**
     * Обработка нового подключения пользователя
     * @param client Объект сокета
     */
    async handleConnection(client: Socket) {
        try {
            const token = this.getTokenFromSocket(client);

            if (!token) {
                client.disconnect();
                return null;
            }

            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('jwt.accessSecret'),
            });

            const userId = payload.sub;
            client.data.userId = userId;

            // Сохраняем соединение в локальной мапе
            const userSockets = this.userConnections.get(userId) || [];
            userSockets.push(client.id);
            this.userConnections.set(userId, userSockets);

            // Подписываем сокет на комнаты
            client.join(`user:${userId}`);

            if (payload.role === 'MASTER') {
                client.join('masters');
                try {
                    const master = await this.prisma.master.findUnique({
                        where: { userId },
                        select: { id: true },
                    });
                    if (master) {
                        client.join(`master:${master.id}`);
                        this.logger.log(`Мастер ${userId} подписан на комнату master:${master.id}`);
                    }
                } catch (err: any) {
                    this.logger.warn(`Не удалось подписать мастера на комнату: ${err?.message}`);
                }
            }
            if (payload.role === 'ADMIN') {
                client.join('admins');
            }

            // Обновляем статус в Redis (с защитой от ошибок)
            try {
                const redisClient = this.redis.getClient();
                if (redisClient.status === 'ready' || redisClient.status === 'connect') {
                    await redisClient.sadd('online:users', userId);
                    await redisClient.hset(`user:${userId}:status`, {
                        online: 'true',
                        lastSeen: new Date().toISOString(),
                    });
                } else {
                    this.logger.warn(`Redis not ready, skipping status update for user ${userId}`);
                }
            } catch (error) {
                this.logger.warn(`Failed to update Redis status for user ${userId}:`, error.message);
            }

            this.logger.log(`Пользователь подключен: ${userId} (Socket: ${client.id})`);
            return userId;
        } catch (error) {
            this.logger.error(`Ошибка при подключении Websocket: ${error.message}`);
            client.disconnect();
            return null;
        }
    }

    /**
     * Обработка отключения пользователя
     * @param client Объект сокета
     */
    async handleDisconnect(client: Socket) {
        const userId = client.data.userId;

        if (userId) {
            const userSockets = this.userConnections.get(userId) || [];
            const updatedSockets = userSockets.filter(id => id !== client.id);

            if (updatedSockets.length === 0) {
                this.userConnections.delete(userId);

                // Обновляем статус оффлайн в Redis (с защитой от ошибок)
                try {
                    const redisClient = this.redis.getClient();
                    if (redisClient.status === 'ready' || redisClient.status === 'connect') {
                        await redisClient.srem('online:users', userId);
                        await redisClient.hset(`user:${userId}:status`, {
                            online: 'false',
                            lastSeen: new Date().toISOString(),
                        });
                    }
                } catch (error) {
                    this.logger.warn(`Failed to update Redis offline status for user ${userId}:`, error.message);
                }

                this.logger.log(`Пользователь полностью отключен (оффлайн): ${userId}`);
                return { userId, isLastConnection: true };
            } else {
                this.userConnections.set(userId, updatedSockets);
                this.logger.log(`Закрыто одно из соединений пользователя: ${userId}`);
            }
        }
        return { userId, isLastConnection: false };
    }

    /**
     * Проверить, онлайн ли пользователь (есть ли активные сокеты)
     */
    isUserOnline(userId: string): boolean {
        const sockets = this.userConnections.get(userId);
        return !!sockets && sockets.length > 0;
    }

    /**
     * Получить список всех онлайн пользователей с их статусами из Redis
     */
    async getOnlineUsers() {
        try {
            const redisClient = this.redis.getClient();
            if (redisClient.status !== 'ready' && redisClient.status !== 'connect') {
                this.logger.warn('Redis not ready, returning empty online users list');
                return [];
            }

            const userIds = await redisClient.smembers('online:users');

            const usersWithStatus = await Promise.all(
                userIds.map(async (userId) => {
                    try {
                        const status = await redisClient.hgetall(`user:${userId}:status`);
                        return { userId, ...status };
                    } catch (error) {
                        this.logger.warn(`Failed to get status for user ${userId}:`, error.message);
                        return { userId };
                    }
                }),
            );

            return usersWithStatus;
        } catch (error) {
            this.logger.warn('Failed to get online users from Redis:', error.message);
            return [];
        }
    }

    private getTokenFromSocket(client: Socket): string | null {
        const token = client.handshake.auth?.token ||
            client.handshake.headers?.authorization?.split(' ')[1];
        return token || null;
    }

    async onModuleDestroy() {
        // Очищаем все соединения при уничтожении модуля для предотвращения утечек памяти
        this.userConnections.clear();
        this.logger.log('WebsocketConnectionService: cleared all user connections');
    }
}
