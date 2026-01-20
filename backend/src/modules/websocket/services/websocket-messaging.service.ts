import { Injectable, Logger } from '@nestjs/common';
import { Server } from 'socket.io';
import { RedisService } from '../../../shared/redis/redis.service';
import { WebsocketConnectionService } from './websocket-connection.service';

@Injectable()
export class WebsocketMessagingService {
    private readonly logger = new Logger(WebsocketMessagingService.name);
    private server: Server;

    constructor(
        private readonly redis: RedisService,
        private readonly connectionService: WebsocketConnectionService,
    ) { }

    /**
     * Установить экземпляр сервера (вызывается из Gateway после инициализации)
     */
    setServer(server: Server) {
        this.server = server;
    }

    /**
     * Отправить сообщение конкретному пользователю
     */
    async sendToUser(userId: string, event: string, data: any) {
        if (this.connectionService.isUserOnline(userId)) {
            this.server.to(`user:${userId}`).emit(event, data);
            return true;
        }

        // Если пользователь оффлайн, сохраняем уведомление для получения позже
        await this.saveOfflineNotification(userId, event, data);
        return false;
    }

    /**
     * Отправить сообщение в комнату мастера
     */
    async sendToMaster(masterId: string, event: string, data: any) {
        if (this.server) {
            this.server.to(`master:${masterId}`).emit(event, data);
        }
    }

    /**
     * Отправить сообщение всем администраторам
     */
    async sendToAdmins(event: string, data: any) {
        if (this.server) {
            this.server.to('admins').emit(event, data);
        }
    }

    /**
     * Отправить сообщение всем подключенным пользователям
     */
    async sendToAll(event: string, data: any) {
        if (this.server) {
            this.server.emit(event, data);
        }
    }

    /**
     * Сохранить уведомление для оффлайн пользователя
     */
    async saveOfflineNotification(userId: string, event: string, data: any) {
        const notification = {
            event,
            data,
            timestamp: new Date().toISOString(),
        };

        await this.redis.getClient().lpush(
            `notifications:offline:${userId}`,
            JSON.stringify(notification),
        );

        // Ограничиваем историю до 50 записей
        await this.redis.getClient().ltrim(`notifications:offline:${userId}`, 0, 49);
    }

    /**
     * Получить и удалить накопленные оффлайн уведомления
     */
    async getOfflineNotifications(userId: string) {
        const notifications = await this.redis.getClient().lrange(
            `notifications:offline:${userId}`,
            0,
            -1,
        );

        const parsed = notifications.map(n => JSON.parse(n));
        await this.redis.getClient().del(`notifications:offline:${userId}`);

        return parsed;
    }
}
