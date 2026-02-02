import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { WebsocketConnectionService } from './services/websocket-connection.service';
import { WebsocketMessagingService } from './services/websocket-messaging.service';
import { WebsocketErrorHandlerService } from './services/websocket-error-handler.service';
import { RedisService } from '../shared/redis/redis.service';
import { Server, Socket } from 'socket.io';
import {
  sanitizeNotificationData,
  sanitizeLeadData,
  sanitizePaymentData,
  sanitizeReviewData,
} from './utils/websocket-sanitizer.util';

/**
 * WebsocketService — координатор модуля Real-time уведомлений.
 * Управляет процессами обмена сообщениями, отслеживанием статусов и интеграцией с Redis.
 */
@Injectable()
export class WebsocketService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(WebsocketService.name);
    private redisSubscriber: any = null;

    constructor(
        private readonly connectionService: WebsocketConnectionService,
        private readonly messagingService: WebsocketMessagingService,
        private readonly redis: RedisService,
        private readonly errorHandler: WebsocketErrorHandlerService,
    ) { }

    private initTimeout: NodeJS.Timeout | null = null;

    onModuleInit() {
        this.logger.log('WebsocketService onModuleInit called');
        // Используем сохранение ссылки на таймер для возможности отмены
        this.initTimeout = setTimeout(() => {
            this.logger.log('Starting Redis subscriptions setup...');
            this.setupRedisSubscriptions().catch((error: any) => {
                const errorMessage = error?.message || error?.toString() || 'Unknown error';
                this.logger.error(`Failed to setup Redis subscriptions: ${errorMessage}`);
            });
            this.initTimeout = null;
        }, 3000); 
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
            await this.messagingService.sendToAdmins('user:offline', { userId: result.userId });
        }
        return result;
    }

    // --- Методы отправки сообщений ---

    async sendToUser(userId: string, event: string, data: any) {
        try {
            // Санитизируем данные перед отправкой
            const sanitizedData = sanitizeNotificationData(data);
            return this.messagingService.sendToUser(userId, event, sanitizedData);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendToUser', userId);
            return false;
        }
    }

    async sendToMaster(masterId: string, event: string, data: any) {
        try {
            // Санитизируем данные перед отправкой
            const sanitizedData = sanitizeNotificationData(data);
            return this.messagingService.sendToMaster(masterId, event, sanitizedData);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendToMaster', masterId);
        }
    }

    async sendToAdmins(event: string, data: any) {
        try {
            // Санитизируем данные перед отправкой
            const sanitizedData = sanitizeNotificationData(data);
            return this.messagingService.sendToAdmins(event, sanitizedData);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendToAdmins');
        }
    }

    async sendToAll(event: string, data: any) {
        try {
            // Санитизируем данные перед отправкой
            const sanitizedData = sanitizeNotificationData(data);
            return this.messagingService.sendToAll(event, sanitizedData);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendToAll');
        }
    }

    async getOfflineNotifications(userId: string) {
        return this.messagingService.getOfflineNotifications(userId);
    }

    async getOnlineUsers() {
        return this.connectionService.getOnlineUsers();
    }

    // --- Бизнес-уведомления ---

    /** Уведомление мастеру о новой заявке. Отправляем в user:${masterUserId} и master:${masterId} (мастер подписан на обе комнаты при подключении). */
    async sendNewLeadNotification(masterId: string, leadData: any, masterUserId?: string) {
        try {
            const sanitizedLeadData = sanitizeLeadData(leadData);
            const notification = sanitizeNotificationData({
                type: 'NEW_LEAD',
                title: 'Новая заявка',
                message: `Новая заявка от ${sanitizedLeadData.clientName || 'клиента'}`,
                data: sanitizedLeadData,
                timestamp: new Date().toISOString(),
                priority: 'high',
            });

            if (masterUserId) {
                await this.sendToUser(masterUserId, 'notification', notification);
            }
            await this.sendToMaster(masterId, 'notification', notification);
            await this.sendToAdmins('admin:notification', { ...notification, masterId });
        } catch (error) {
            this.errorHandler.handleError(error, 'sendNewLeadNotification', masterId);
        }
    }

    /** Уведомление клиенту: заявка успешно отправлена мастеру */
    async sendLeadSentToClient(clientId: string, payload: { leadId: string; masterName: string }) {
        try {
            const notification = sanitizeNotificationData({
                type: 'LEAD_SENT',
                title: 'Заявка отправлена',
                message: `Заявка отправлена мастеру ${payload.masterName || ''}`.trim(),
                data: payload,
                timestamp: new Date().toISOString(),
            });
            await this.sendToUser(clientId, 'notification', notification);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendLeadSentToClient', clientId);
        }
    }

    async sendPaymentNotification(userId: string, paymentData: any) {
        try {
            // Санитизируем данные платежа перед отправкой
            const sanitizedPaymentData = sanitizePaymentData(paymentData);
            
            const notification = sanitizeNotificationData({
                type: 'PAYMENT_SUCCESS',
                title: 'Платеж успешен',
                message: `Оплата тарифа ${sanitizedPaymentData.tariffType} прошла успешно`,
                data: sanitizedPaymentData,
                timestamp: new Date().toISOString(),
            });

            await this.sendToUser(userId, 'notification', notification);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendPaymentNotification', userId);
        }
    }

    async sendReviewNotification(masterId: string, reviewData: any) {
        try {
            // Санитизируем данные отзыва перед отправкой
            const sanitizedReviewData = sanitizeReviewData(reviewData);
            
            const notification = sanitizeNotificationData({
                type: 'NEW_REVIEW',
                title: 'Новый отзыв',
                message: `Пользователь оставил отзыв с оценкой ${sanitizedReviewData.rating}/5`,
                data: sanitizedReviewData,
                timestamp: new Date().toISOString(),
            });

            await this.sendToMaster(masterId, 'notification', notification);
        } catch (error) {
            this.errorHandler.handleError(error, 'sendReviewNotification', masterId);
        }
    }

    // --- Redis Subscriptions ---

    private async setupRedisSubscriptions() {
        try {
            const redisClient = this.redis.getClient();
            if (redisClient.status !== 'connect' && redisClient.status !== 'ready') {
                this.logger.warn(`Redis not ready (status: ${redisClient.status}), waiting for connection...`);
                try {
                    await Promise.race([
                        new Promise<void>((resolve, reject) => {
                            let resolved = false;
                            
                            const readyHandler = () => {
                                if (!resolved) {
                                    resolved = true;
                                    cleanup();
                                    resolve();
                                }
                            };
                            
                            const errorHandler = (err?: Error | string) => {
                                if (!resolved) {
                                    resolved = true;
                                    cleanup();
                                    if (err instanceof Error) {
                                        reject(err);
                                    } else if (typeof err === 'string') {
                                        reject(new Error(err));
                                    } else {
                                        reject(new Error('Redis connection error'));
                                    }
                                }
                            };
                            
                            const cleanup = () => {
                                redisClient.removeListener('ready', readyHandler);
                                redisClient.removeListener('error', errorHandler);
                            };
                            
                            // Проверяем статус сразу (может измениться между проверками)
                            if (redisClient.status === 'connect' || redisClient.status === 'ready') {
                                // Если уже подключен, ждем события 'ready' для полной готовности (если еще не ready)
                                if (redisClient.status === 'ready') {
                                    if (!resolved) {
                                        resolved = true;
                                        cleanup();
                                        resolve();
                                    }
                                    return;
                                }
                                // Если connect, ждем ready
                                redisClient.once('ready', readyHandler);
                                redisClient.once('error', errorHandler);
                                return;
                            }
                            
                            // Подписываемся на события для подключения
                            redisClient.once('ready', readyHandler);
                            redisClient.once('error', errorHandler);
                        }),
                        new Promise<void>((_, reject) => {
                            setTimeout(() => {
                                reject(new Error('Redis connection timeout'));
                            }, 10000); 
                        }),
                    ]).catch((error: any) => {
                        if (error && error instanceof Error) {
                            throw error;
                        }
                        throw new Error(error?.message || 'Unknown Redis connection error');
                    });
                } catch (error: any) {
                    this.logger.warn(`Redis connection timeout, skipping subscriptions setup: ${error?.message || 'Unknown error'}`);
                    return; 
                }
            }
          
            if (redisClient.status !== 'connect' && redisClient.status !== 'ready') {
                this.logger.warn(`Redis still not connected (status: ${redisClient.status}), skipping duplicate creation`);
                return;
            }
            
            let redisSub;
            try {
                redisSub = redisClient.duplicate();
                this.redisSubscriber = redisSub; 
            } catch (error: any) {
                this.logger.error(`Failed to create Redis duplicate: ${error?.message || 'Unknown error'}`);
                return;
            }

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
                    // Безопасный парсинг JSON с обработкой ошибок
                    const data = this.errorHandler.parseJSONSafely<any>(message, `Redis message from ${channel}`);
                    if (!data || typeof data !== 'object') {
                        this.logger.warn(`Failed to parse Redis message from ${channel}`);
                        return;
                    }

                    switch (channel) {
                        case 'notifications:system':
                            await this.errorHandler.handleAsyncError(
                                () => this.handleSystemNotification(data),
                                `handleSystemNotification from ${channel}`,
                            );
                            break;
                        case 'notifications:leads':
                            if (data.masterId && data.lead) {
                                await this.errorHandler.handleAsyncError(
                                    () => this.sendNewLeadNotification(data.masterId, data.lead),
                                    `sendNewLeadNotification from ${channel}`,
                                    undefined,
                                );
                            } else {
                                this.logger.warn(`Invalid lead notification data: missing masterId or lead`);
                            }
                            break;
                        case 'notifications:payments':
                            if (data.userId && data.payment) {
                                await this.errorHandler.handleAsyncError(
                                    () => this.sendPaymentNotification(data.userId, data.payment),
                                    `sendPaymentNotification from ${channel}`,
                                    undefined,
                                );
                            } else {
                                this.logger.warn(`Invalid payment notification data: missing userId or payment`);
                            }
                            break;
                        case 'notifications:reviews':
                            if (data.masterId && data.review) {
                                await this.errorHandler.handleAsyncError(
                                    () => this.sendReviewNotification(data.masterId, data.review),
                                    `sendReviewNotification from ${channel}`,
                                    undefined,
                                );
                            } else {
                                this.logger.warn(`Invalid review notification data: missing masterId or review`);
                            }
                            break;
                    }
                } catch (error: any) {
                    this.errorHandler.handleError(error, `Redis message handler for ${channel}`);
                }
            });
        } catch (error: any) {
            this.logger.error(`Failed to setup Redis subscriptions: ${error?.message || 'Unknown error'}`);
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

    async onModuleDestroy() {
        // Отменяем таймер инициализации, если он еще не выполнился
        if (this.initTimeout) {
            clearTimeout(this.initTimeout);
            this.initTimeout = null;
            this.logger.log('Cancelled Redis subscriptions setup timeout');
        }

        if (this.redisSubscriber) {
            try {
                // Удаляем все обработчики событий перед закрытием для предотвращения утечек памяти
                this.redisSubscriber.removeAllListeners();
                await this.redisSubscriber.quit().catch(() => {
                });
                this.logger.log('Redis subscriber closed');
            } catch (error) {
                this.logger.debug('Redis subscriber closed');
            } finally {
                this.redisSubscriber = null;
            }
        }
    }
}
