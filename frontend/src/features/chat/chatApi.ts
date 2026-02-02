import { api } from '@/services/api';

export interface ChatFile {
  id: string;
  filename: string;
  path: string;
  mimetype: string;
  size: number;
}

export interface MessageFile {
  id: string;
  file: ChatFile;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: 'CLIENT' | 'MASTER';
  content: string;
  files: MessageFile[];
  readAt: string | null;
  createdAt: string;
}

export interface LeadInfo {
  id: string;
  clientName: string | null;
  clientPhone: string;
  message: string;
  status: string;
}

export interface MasterInfo {
  id: string;
  firstName: string;
  lastName: string;
  avatarFile: { path: string } | null;
}

export interface ClientInfo {
  id: string;
  email: string;
  avatarFile: { path: string } | null;
}

export interface Conversation {
  id: string;
  leadId: string;
  lead: LeadInfo;
  master: MasterInfo;
  client: ClientInfo | null;
  clientPhone: string | null;
  lastMessage: ChatMessage | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
}

export interface ConversationDetail extends Omit<Conversation, 'lastMessage' | 'unreadCount'> {
  masterId: string;
  clientId: string | null;
}

export interface MessagesResponse {
  messages: ChatMessage[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SendMessageDto {
  content: string;
  fileIds?: string[];
}

export interface CreateConversationDto {
  leadId: string;
}

function unwrap<T>(response: any): T {
  return response?.data ?? response;
}

export const chatApi = api.injectEndpoints({
  endpoints: (build) => ({
    getConversations: build.query<Conversation[], void>({
      query: () => ({ url: '/conversations', method: 'GET' }),
      transformResponse: (response: any): Conversation[] => {
        const data = unwrap<Conversation[]>(response);
        return Array.isArray(data) ? data : [];
      },
      providesTags: ['Chat'],
    }),
    getUnreadCount: build.query<{ count: number }, void>({
      query: () => ({ url: '/conversations/unread-count', method: 'GET' }),
      transformResponse: (response: any): { count: number } => {
        const data = unwrap<{ count: number }>(response);
        return { count: data?.count ?? 0 };
      },
      providesTags: ['ChatMessages'],
    }),
    getConversationByLeadId: build.query<ConversationDetail | null, string>({
      query: (leadId) => ({ url: `/conversations/by-lead/${leadId}`, method: 'GET' }),
      transformResponse: (response: any): ConversationDetail | null => {
        const data = unwrap<ConversationDetail | null>(response);
        return data || null;
      },
      providesTags: (_r, _e, leadId) => [{ type: 'Chat', id: `lead-${leadId}` }],
    }),
    getConversation: build.query<ConversationDetail, string>({
      query: (id) => ({ url: `/conversations/${id}`, method: 'GET' }),
      transformResponse: (response: any): ConversationDetail => unwrap<ConversationDetail>(response),
      providesTags: (_r, _e, id) => [{ type: 'Chat', id }],
    }),
    getMessages: build.query<MessagesResponse, { id: string; page?: number; limit?: number }>({
      query: ({ id, page = 1, limit = 50 }) => ({
        url: `/conversations/${id}/messages`,
        method: 'GET',
        params: { page, limit },
      }),
      transformResponse: (response: any): MessagesResponse => {
        const data = unwrap<MessagesResponse>(response);
        return {
          messages: Array.isArray(data?.messages) ? data.messages : [],
          pagination: data?.pagination ?? { page: 1, limit: 50, total: 0, totalPages: 0 },
        };
      },
      providesTags: (_r, _e, { id }) => [{ type: 'ChatMessages', id }],
    }),
    createConversation: build.mutation<ConversationDetail, CreateConversationDto>({
      query: (body) => ({ url: '/conversations', method: 'POST', data: body }),
      transformResponse: (response: any): ConversationDetail => unwrap<ConversationDetail>(response),
      invalidatesTags: ['Chat'],
    }),
    sendMessage: build.mutation<ChatMessage, { conversationId: string } & SendMessageDto>({
      query: ({ conversationId, ...body }) => ({
        url: `/conversations/${conversationId}/messages`,
        method: 'POST',
        data: body,
      }),
      transformResponse: (response: any): ChatMessage => unwrap<ChatMessage>(response),
      invalidatesTags: (_r, _e, { conversationId }) => [
        { type: 'ChatMessages', id: conversationId },
        'Chat',
      ],
    }),
    markAsRead: build.mutation<{ count: number }, string>({
      query: (conversationId) => ({
        url: `/conversations/${conversationId}/read`,
        method: 'PATCH',
      }),
      transformResponse: (response: any): { count: number } => {
        const data = unwrap<{ count: number }>(response);
        return { count: data?.count ?? 0 };
      },
      invalidatesTags: (_r, _e, conversationId) => [
        { type: 'ChatMessages', id: conversationId },
        'ChatMessages',
      ],
    }),
    closeConversation: build.mutation<ConversationDetail, string>({
      query: (conversationId) => ({
        url: `/conversations/${conversationId}/close`,
        method: 'PATCH',
      }),
      transformResponse: (response: any): ConversationDetail => unwrap<ConversationDetail>(response),
      invalidatesTags: ['Chat'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetConversationsQuery,
  useGetUnreadCountQuery,
  useGetConversationByLeadIdQuery,
  useGetConversationQuery,
  useGetMessagesQuery,
  useCreateConversationMutation,
  useSendMessageMutation,
  useMarkAsReadMutation,
  useCloseConversationMutation,
} = chatApi;
