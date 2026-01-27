import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { WebsocketConnectionService } from './services/websocket-connection.service';
import { WebsocketMessagingService } from './services/websocket-messaging.service';
import { RedisService } from '../shared/redis/redis.service';
import { Server, Socket } from 'socket.io';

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
                    const data = JSON.parse(message);
                    switch (channel) {
                        case 'notifications:system':
                            await this.handleSystemNotification(data).catch(err => {
                                this.logger.error(`Error handling system notification: ${err?.message || 'Unknown error'}`);
                            });
                            break;
                        case 'notifications:leads':
                            await this.sendNewLeadNotification(data.masterId, data.lead).catch(err => {
                                this.logger.error(`Error sending lead notification: ${err?.message || 'Unknown error'}`);
                            });
                            break;
                        case 'notifications:payments':
                            await this.sendPaymentNotification(data.userId, data.payment).catch(err => {
                                this.logger.error(`Error sending payment notification: ${err?.message || 'Unknown error'}`);
                            });
                            break;
                        case 'notifications:reviews':
                            await this.sendReviewNotification(data.masterId, data.review).catch(err => {
                                this.logger.error(`Error sending review notification: ${err?.message || 'Unknown error'}`);
                            });
                            break;
                    }
                } catch (error: any) {
                    this.logger.error(`Ошибка обработки Redis сообщения: ${error?.message || 'Unknown error'}`);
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
