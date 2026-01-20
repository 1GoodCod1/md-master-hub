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
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { WebsocketService } from './websocket.service';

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
  handleSubscribeToMaster(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { masterId: string },
  ) {
    client.join(`master:${data.masterId}`);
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