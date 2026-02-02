import type { Server, Socket } from 'socket.io';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger, UseGuards, Inject, forwardRef } from '@nestjs/common';
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { ChatService } from './chat.service';
import { SendMessageWsDto, TypingDto } from './dto';
import { WebsocketService } from '../websocket/websocket.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: 'chat',
  transports: ['websocket', 'polling'],
  allowEIO3: true,
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private userConversations: Map<string, Set<string>> = new Map(); // userId -> Set of conversationIds

  constructor(
    private readonly chatService: ChatService,
    @Inject(forwardRef(() => WebsocketService))
    private readonly websocketService: WebsocketService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('Chat Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || 
                    client.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (!token) {
        this.logger.warn('Chat connection without token');
        client.disconnect();
        return;
      }

      this.logger.log(`Chat client connected: ${client.id}`);
    } catch (error: any) {
      this.logger.error(`Chat connection error: ${error?.message}`);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId) {
      const userConvs = this.userConversations.get(userId);
      if (userConvs) {
        userConvs.forEach((convId) => {
          client.leave(`conversation:${convId}`);
        });
        this.userConversations.delete(userId);
      }
    }
    this.logger.log(`Chat client disconnected: ${client.id}`);
  }

  @SubscribeMessage('chat:join')
  @UseGuards(WsJwtGuard)
  async handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    try {
      const userId = client.data.userId;
      const user = {
        id: userId,
        role: client.data.userRole,
      };
      await this.chatService.getConversation(data.conversationId, user);

      client.join(`conversation:${data.conversationId}`);

      if (!this.userConversations.has(userId)) {
        this.userConversations.set(userId, new Set());
      }
      this.userConversations.get(userId)?.add(data.conversationId);

      this.logger.log(`User ${userId} joined conversation ${data.conversationId}`);

      return { success: true, conversationId: data.conversationId };
    } catch (error: any) {
      this.logger.error(`Error joining conversation: ${error?.message}`);
      return { success: false, error: error?.message };
    }
  }

  @SubscribeMessage('chat:leave')
  @UseGuards(WsJwtGuard)
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const userId = client.data.userId;
    client.leave(`conversation:${data.conversationId}`);
    
    const userConvs = this.userConversations.get(userId);
    if (userConvs) {
      userConvs.delete(data.conversationId);
    }

    this.logger.log(`User ${userId} left conversation ${data.conversationId}`);
    return { success: true, conversationId: data.conversationId };
  }

  @SubscribeMessage('chat:message')
  @UseGuards(WsJwtGuard)
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SendMessageWsDto,
  ) {
    try {
      const userId = client.data.userId;
      const user = {
        id: userId,
        role: client.data.userRole,
      };

      const message = await this.chatService.sendMessage(
        data.conversationId,
        { content: data.content, fileIds: data.fileIds },
        user,
      );

      // Broadcast to all clients in the conversation room
      this.server.to(`conversation:${data.conversationId}`).emit('chat:message', {
        ...message,
        conversationId: data.conversationId,
      });

      // Send notification to offline users
      await this.notifyOfflineUser(message, data.conversationId);

      this.logger.log(`Message sent in conversation ${data.conversationId}`);

      return { success: true, message };
    } catch (error: any) {
      this.logger.error(`Error sending message: ${error?.message}`);
      return { success: false, error: error?.message };
    }
  }

  @SubscribeMessage('chat:typing')
  @UseGuards(WsJwtGuard)
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: TypingDto,
  ) {
    const userId = client.data.userId;
    const userRole = client.data.userRole;

    // Broadcast typing status to other users in the conversation
    client.to(`conversation:${data.conversationId}`).emit('chat:typing', {
      conversationId: data.conversationId,
      userId,
      userRole,
      isTyping: data.isTyping,
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  }

  @SubscribeMessage('chat:read')
  @UseGuards(WsJwtGuard)
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    try {
      const userId = client.data.userId;
      const user = {
        id: userId,
        role: client.data.userRole,
      };

      const result = await this.chatService.markAsRead(data.conversationId, user);

      // Notify other users in the conversation
      client.to(`conversation:${data.conversationId}`).emit('chat:read', {
        conversationId: data.conversationId,
        readBy: userId,
        timestamp: new Date().toISOString(),
      });

      return { success: true, ...result };
    } catch (error: any) {
      this.logger.error(`Error marking as read: ${error?.message}`);
      return { success: false, error: error?.message };
    }
  }

  /**
   * Send notification to offline user via main notification system
   */
  private async notifyOfflineUser(message: any, conversationId: string) {
    try {
      const conversation = message.conversation;
      if (!conversation) return;

      // Determine recipient
      const recipientUserId =
        message.senderType === 'MASTER'
          ? conversation.clientId
          : null; // Master notifications go through master room

      if (recipientUserId) {
        // Notify client via main websocket
        await this.websocketService.sendToUser(recipientUserId, 'notification', {
          type: 'NEW_CHAT_MESSAGE',
          title: 'Новое сообщение',
          message: `У вас новое сообщение в чате`,
          data: {
            conversationId,
            messageId: message.id,
            senderType: message.senderType,
          },
          timestamp: new Date().toISOString(),
          priority: 'normal',
        });
      } else if (message.senderType === 'CLIENT') {
        // Notify master
        await this.websocketService.sendToMaster(conversation.masterId, 'notification', {
          type: 'NEW_CHAT_MESSAGE',
          title: 'Новое сообщение',
          message: `Новое сообщение от клиента`,
          data: {
            conversationId,
            messageId: message.id,
            senderType: message.senderType,
          },
          timestamp: new Date().toISOString(),
          priority: 'high',
        });
      }
    } catch (error: any) {
      this.logger.error(`Error notifying offline user: ${error?.message}`);
    }
  }

  /**
   * Emit event to specific conversation (for external use)
   */
  emitToConversation(conversationId: string, event: string, data: any) {
    this.server.to(`conversation:${conversationId}`).emit(event, data);
  }
}
