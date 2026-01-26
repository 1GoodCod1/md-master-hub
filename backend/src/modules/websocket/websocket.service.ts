import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { WebsocketConnectionService } from './services/websocket-connection.service';
import { WebsocketMessagingService } from './services/websocket-messaging.service';
import { RedisService } from '../../shared/redis/redis.service';
import { Server, Socket } from 'socket.io';

/**
 * WebsocketService — координатор модуля Real-time уведомлений.
 * Управляет процессами обмена сообщениями, отслеживанием статусов и интеграцией с Redis.
 */
@Injectable()
export class WebsocketService implements OnModuleInit {
    private readonly logger = new Logger(WebsocketService.name);

    constructor(
        private readonly connectionService: WebsocketConnectionService,
        private readonly messagingService: WebsocketMessagingService,
        private readonly redis: RedisService,
    ) { }

    onModuleInit() {
        // Запускаем подписку на Redis в фоновом режиме, чтобы не блокировать старт приложения
        setImmediate(() => {
            this.setupRedisSubscriptions();
        });
    }

    /**
     * Инициализация сервера (вызывается из Gateway)
     */
    initServer(server: Server) {
        this.messagingService.setServer(server);
        this.logger.log('Websocket Server проброшен в сервисы');
    }

    /**
     * Регистрация нового соединения
     */
    async handleConnection(client: Socket) {
        return this.connectionService.handleConnection(client);
    }

    /**
     * Регистрация отключения
     */
    async handleDisconnect(client: Socket) {
        const result = await this.connectionService.handleDisconnect(client);
        if (result.userId && result.isLastConnection) {
            // Уведомляем админов о выходе пользователя
            await this.messagingService.sendToAdmins('user:offline', { userId: result.userId });
        }
        return result;
    }

    // --- Методы отправки сообщений ---

    async sendToUser(userId: string, event: string, data: any) {
        return this.messagingService.sendToUser(userId, event, data);
    }

    async sendToMaster(masterId: string, event: string, data: any) {
        return this.messagingService.sendToMaster(masterId, event, data);
    }

    async sendToAdmins(event: string, data: any) {
        return this.messagingService.sendToAdmins(event, data);
    }

    async sendToAll(event: string, data: any) {
        return this.messagingService.sendToAll(event, data);
    }

    async getOfflineNotifications(userId: string) {
        return this.messagingService.getOfflineNotifications(userId);
    }

    async getOnlineUsers() {
        return this.connectionService.getOnlineUsers();
    }

    // --- Бизнес-уведомления ---

    async sendNewLeadNotification(masterId: string, leadData: any) {
        const notification = {
            type: 'NEW_LEAD',
            title: 'Новая заявка',
            message: `Новая заявка от ${leadData.clientName || 'клиента'}`,
            data: leadData,
            timestamp: new Date().toISOString(),
            priority: 'high',
        };

        await this.sendToMaster(masterId, 'notification', notification);
        await this.sendToAdmins('admin:notification', { ...notification, masterId });
    }

    async sendPaymentNotification(userId: string, paymentData: any) {
        const notification = {
            type: 'PAYMENT_SUCCESS',
            title: 'Платеж успешен',
            message: `Оплата тарифа ${paymentData.tariffType} прошла успешно`,
            data: paymentData,
            timestamp: new Date().toISOString(),
        };

        await this.sendToUser(userId, 'notification', notification);
    }

    async sendReviewNotification(masterId: string, reviewData: any) {
        const notification = {
            type: 'NEW_REVIEW',
            title: 'Новый отзыв',
            message: `Пользователь оставил отзыв с оценкой ${reviewData.rating}/5`,
            data: reviewData,
            timestamp: new Date().toISOString(),
        };

        await this.sendToMaster(masterId, 'notification', notification);
    }

    // --- Redis Subscriptions ---

    private setupRedisSubscriptions() {
        try {
            const redisSub = this.redis.getClient().duplicate();

            const channels = [
                'notifications:system',
                'notifications:leads',
                'notifications:payments',
                'notifications:reviews'
            ];

            // Обрабатываем ошибки подключения Redis subscriber
            redisSub.on('error', (err) => {
                this.logger.error(`Redis subscriber error: ${err.message}`);
            });

            redisSub.on('ready', () => {
                this.logger.log('Redis subscriber ready');
                channels.forEach(ch => redisSub.subscribe(ch));
                this.logger.log(`Подписка на Redis каналы оформлена: ${channels.join(', ')}`);
            });

            redisSub.on('message', async (channel, message) => {
                try {
                    const data = JSON.parse(message);
                    switch (channel) {
                        case 'notifications:system':
                            await this.handleSystemNotification(data);
                            break;
                        case 'notifications:leads':
                            await this.sendNewLeadNotification(data.masterId, data.lead);
                            break;
                        case 'notifications:payments':
                            await this.sendPaymentNotification(data.userId, data.payment);
                            break;
                        case 'notifications:reviews':
                            await this.sendReviewNotification(data.masterId, data.review);
                            break;
                    }
                } catch (error) {
                    this.logger.error(`Ошибка обработки Redis сообщения: ${error.message}`);
                }
            });
        } catch (error) {
            this.logger.error(`Failed to setup Redis subscriptions: ${error.message}`);
        }
    }

    private async handleSystemNotification(data: any) {
        if (data.type === 'BACKUP_COMPLETED') {
            await this.sendToAdmins('system:notification', {
                type: 'BACKUP',
                title: 'Резервное копирование',
                message: 'Резервное копирование завершено успешно',
                data,
                timestamp: new Date().toISOString(),
            });
        }
    }
}
