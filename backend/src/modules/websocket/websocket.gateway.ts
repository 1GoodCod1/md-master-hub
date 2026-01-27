import type { Server, Socket } from 'socket.io';
import {
  WebSocketGateway as NestWebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { WsException } from '@nestjs/websockets';
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { WebsocketService } from './websocket.service';
import { WebsocketErrorHandlerService } from './services/websocket-error-handler.service';
import { PrismaService } from '../shared/database/prisma.service';
import { sanitizeMasterId } from './utils/websocket-sanitizer.util';

@NestWebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: 'notifications',
  transports: ['websocket', 'polling'], // Явно указываем транспорты
  allowEIO3: true, // Поддержка старых клиентов
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);
  private prisma: PrismaService | null = null;

  constructor(
    private readonly websocketService: WebsocketService,
    private readonly moduleRef: ModuleRef,
    private readonly errorHandler: WebsocketErrorHandlerService,
  ) {
    this.logger.log('Websocket Gateway constructor called');
  }

  // Получаем PrismaService лениво, когда он понадобится
  private async getPrismaService(): Promise<PrismaService | null> {
    if (!this.prisma) {
      try {
        this.prisma = this.moduleRef.get(PrismaService, { strict: false });
        if (!this.prisma) {
          this.logger.warn('PrismaService not found in module');
          return null;
        }
      } catch (error: any) {
        this.logger.warn(`Failed to get PrismaService: ${error?.message || 'Unknown error'}`);
        return null;
      }
    }
    return this.prisma;
  }

  afterInit(server: Server) {
    this.logger.log('Websocket Gateway afterInit called');
    try {
      this.websocketService.initServer(server);
      this.logger.log('Websocket Gateway инициализирован успешно');
    } catch (error: any) {
      this.logger.error(`Ошибка при инициализации Gateway: ${error?.message || 'Unknown error'}`);
    }
  }

  async handleConnection(client: Socket) {
    try {
      const userId = await this.websocketService.handleConnection(client);
      if (userId) {
        // Отправляем приветственное сообщение и проверяем оффлайн уведомления
        try {
          const offlineNotifications = await this.websocketService.getOfflineNotifications(userId);

          client.emit('connected', {
            message: 'Успешное подключение к уведомлениям',
            userId,
            timestamp: new Date().toISOString(),
            offlineCount: offlineNotifications.length,
          });

          for (const notification of offlineNotifications) {
            client.emit(notification.event, notification.data);
          }
        } catch (error: any) {
          this.logger.error(`Error getting offline notifications: ${error?.message || 'Unknown error'}`);
          client.emit('connected', {
            message: 'Успешное подключение к уведомлениям',
            userId,
            timestamp: new Date().toISOString(),
            offlineCount: 0,
          });
        }
      }
    } catch (error: any) {
      this.logger.error(`Error in handleConnection: ${error?.message || 'Unknown error'}`);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    try {
      await this.websocketService.handleDisconnect(client);
    } catch (error: any) {
      this.logger.error(`Error in handleDisconnect: ${error?.message || 'Unknown error'}`);
    }
  }

  @SubscribeMessage('subscribe:master')
  @UseGuards(WsJwtGuard)
  async handleSubscribeToMaster(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { masterId: string },
  ) {
    try {
      const userId = client.data.userId;
      
      // Валидация и санитизация входных данных
      this.errorHandler.validateInput(data, {
        masterId: (value) => typeof value === 'string' && value.trim().length > 0,
      }, 'handleSubscribeToMaster');

      const sanitizedMasterId = sanitizeMasterId(data.masterId);
      if (!sanitizedMasterId) {
        throw this.errorHandler.handleError(
          new Error('Invalid masterId format'),
          'handleSubscribeToMaster',
          userId,
        );
      }
      
      // ЗАЩИТА: Проверяем, что пользователь может подписаться на этого мастера
      const prisma = await this.getPrismaService();
      if (!prisma) {
        this.logger.warn('PrismaService not available, skipping validation');
        client.join(`master:${sanitizedMasterId}`);
        return { success: true, masterId: sanitizedMasterId };
      }
      
      const user = await this.errorHandler.handleAsyncError(
        () => prisma.user.findUnique({
          where: { id: userId },
          include: { masterProfile: true },
        }),
        'handleSubscribeToMaster - findUser',
        userId,
      );

      if (!user) {
        throw this.errorHandler.handleError(
          new Error('User not found'),
          'handleSubscribeToMaster',
          userId,
        );
      }

      const isMasterOwner = user.role === 'MASTER' && user.masterProfile?.id === sanitizedMasterId;
      const isAdmin = user.role === 'ADMIN';

      if (!isMasterOwner && !isAdmin) {
        this.logger.warn(`Unauthorized subscribe attempt: userId=${userId}, masterId=${sanitizedMasterId}`);
        throw this.errorHandler.handleError(
          new Error('Unauthorized to subscribe to this master'),
          'handleSubscribeToMaster',
          userId,
        );
      }

      client.join(`master:${sanitizedMasterId}`);
      this.logger.log(`User ${userId} subscribed to master:${sanitizedMasterId}`);
      return { success: true, masterId: sanitizedMasterId };
    } catch (error: any) {
      if (error instanceof WsException) {
        throw error;
      }
      throw this.errorHandler.handleError(error, 'handleSubscribeToMaster', client.data.userId);
    }
  }

  @SubscribeMessage('unsubscribe:master')
  handleUnsubscribeFromMaster(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { masterId: string },
  ) {
    client.leave(`master:${data.masterId}`);
    return { success: true, masterId: data.masterId };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { masterId: string; isTyping: boolean },
  ) {
    const userId = client.data.userId;
    this.server.to(`master:${data.masterId}`).emit('user:typing', {
      userId,
      isTyping: data.isTyping,
      timestamp: new Date().toISOString(),
    });
  }
}