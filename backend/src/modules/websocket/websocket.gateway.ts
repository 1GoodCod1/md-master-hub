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
import { WsException } from '@nestjs/websockets';
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { WebsocketService } from './websocket.service';
import { PrismaService } from '../../shared/database/prisma.service';

@NestWebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: 'notifications',
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);

  constructor(
    private readonly websocketService: WebsocketService,
    private readonly prisma: PrismaService,
  ) { }

  afterInit(server: Server) {
    this.logger.log('Websocket Gateway инициализирован');
    this.websocketService.initServer(server);
  }

  async handleConnection(client: Socket) {
    const userId = await this.websocketService.handleConnection(client);
    if (userId) {
      // Отправляем приветственное сообщение и проверяем оффлайн уведомления
      const offlineNotifications = await this.websocketService.getOfflineNotifications(userId);

      client.emit('connected', {
        message: 'Успешное подключение к уведомлениям',
        userId,
        timestamp: new Date().toISOString(),
        offlineCount: offlineNotifications.length,
      });

      // Если были оффлайн уведомления, отправляем их по очереди
      for (const notification of offlineNotifications) {
        client.emit(notification.event, notification.data);
      }
    }
  }

  async handleDisconnect(client: Socket) {
    await this.websocketService.handleDisconnect(client);
  }

  @SubscribeMessage('subscribe:master')
  @UseGuards(WsJwtGuard)
  async handleSubscribeToMaster(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { masterId: string },
  ) {
    const userId = client.data.userId;
    
    // ЗАЩИТА: Проверяем, что пользователь может подписаться на этого мастера
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { masterProfile: true },
    });

    if (!user) {
      throw new WsException('User not found');
    }

    // Разрешаем подписку только если:
    // 1. Это сам мастер подписывается на свои уведомления
    // 2. Это админ
    const isMasterOwner = user.role === 'MASTER' && user.masterProfile?.id === data.masterId;
    const isAdmin = user.role === 'ADMIN';

    if (!isMasterOwner && !isAdmin) {
      this.logger.warn(`Unauthorized subscribe attempt: userId=${userId}, masterId=${data.masterId}`);
      throw new WsException('Unauthorized to subscribe to this master');
    }

    client.join(`master:${data.masterId}`);
    this.logger.log(`User ${userId} subscribed to master:${data.masterId}`);
    return { success: true, masterId: data.masterId };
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