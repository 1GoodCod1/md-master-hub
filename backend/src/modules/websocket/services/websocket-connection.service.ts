import { Injectable, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../../shared/redis/redis.service';

@Injectable()
export class WebsocketConnectionService {
    private readonly logger = new Logger(WebsocketConnectionService.name);
    private userConnections = new Map<string, string[]>(); // userId -> socketIds

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly redis: RedisService,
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
            }
            if (payload.role === 'ADMIN') {
                client.join('admins');
            }

            // Обновляем статус в Redis
            await this.redis.getClient().sadd('online:users', userId);
            await this.redis.getClient().hset(`user:${userId}:status`, {
                online: 'true',
                lastSeen: new Date().toISOString(),
            });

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

                // Обновляем статус оффлайн в Redis
                await this.redis.getClient().srem('online:users', userId);
                await this.redis.getClient().hset(`user:${userId}:status`, {
                    online: 'false',
                    lastSeen: new Date().toISOString(),
                });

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
        const userIds = await this.redis.getClient().smembers('online:users');

        const usersWithStatus = await Promise.all(
            userIds.map(async (userId) => {
                const status = await this.redis.getClient().hgetall(`user:${userId}:status`);
                return { userId, ...status };
            }),
        );

        return usersWithStatus;
    }

    private getTokenFromSocket(client: Socket): string | null {
        const token = client.handshake.auth?.token ||
            client.handshake.headers?.authorization?.split(' ')[1];
        return token || null;
    }
}
