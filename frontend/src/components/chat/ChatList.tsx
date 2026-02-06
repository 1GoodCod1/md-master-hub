import { MessageCircle, Circle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useGetConversationsQuery, type Conversation } from '@/features/chat/chatApi';
import {
  getFileUrl,
  formatMessageDate,
  truncateMessage,
  getOtherPartyFromConversation,
  groupConversationsByContact,
} from '@/utils/chat';
import { MESSAGE_PREVIEW_MAX_LENGTH } from '@/features/chat/constants';
import type { ChatListProps } from '@/types/chat';
import { cn } from '@/lib/utils';

export default function ChatList({
  onSelectConversation,
  selectedConversationId,
  userRole,
}: ChatListProps) {
  const { t } = useTranslation();
  const ns = userRole === 'CLIENT' ? 'clientDashboard' : 'dashboard';

  const { data: conversationsData, isLoading } = useGetConversationsQuery();

  const rawConversations = Array.isArray(conversationsData) ? conversationsData : [];
  const conversations = groupConversationsByContact(rawConversations, userRole) as Conversation[];

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-3">
            <div className="size-12 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-[60%] animate-pulse rounded bg-muted" />
              <div className="h-4 w-[80%] animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-primary/10">
          <MessageCircle className="size-9 text-primary" />
        </div>
        <h3 className="text-lg font-semibold text-muted-foreground">
          {t(`${ns}.noActiveChats`)}
        </h3>
        <p className="text-sm text-muted-foreground">{t(`${ns}.noActiveChatsHint`)}</p>
      </div>
    );
  }

  return (
    <ul className="py-0">
      {conversations.map((conv: Conversation) => {
        const isSelected = conv.id === selectedConversationId;
        const otherParty = getOtherPartyFromConversation(conv, userRole);

        const lastMessagePreview = conv.lastMessage
          ? truncateMessage(conv.lastMessage.content, MESSAGE_PREVIEW_MAX_LENGTH)
          : conv.lead.message
            ? truncateMessage(conv.lead.message, MESSAGE_PREVIEW_MAX_LENGTH)
            : t('common.startConversation');

        const lastMessageTime = conv.lastMessage?.createdAt || conv.createdAt;
        const formattedTime = formatMessageDate(lastMessageTime, t('common.yesterday'));

        return (
          <li key={conv.id}>
            <button
              type="button"
              className={cn(
                'flex w-full items-center gap-3 border-b border-border/50 px-4 py-3 text-left transition-colors hover:bg-muted/50',
                isSelected && 'bg-primary/10 hover:bg-primary/15',
              )}
              onClick={() => onSelectConversation(conv.id)}
            >
              <div className="relative shrink-0">
                {conv.unreadCount > 0 && (
                  <Badge
                    className="absolute -right-1 -top-1 size-5 min-w-5 justify-center rounded-full p-0 text-[10px]"
                    variant="default"
                  >
                    {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                  </Badge>
                )}
                <Avatar className="size-12 bg-primary/15 text-primary">
                  <AvatarImage src={otherParty?.avatar ? getFileUrl(otherParty.avatar) : undefined} />
                  <AvatarFallback className="font-semibold">
                    {otherParty?.name?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {userRole === 'CLIENT' && otherParty?.isOnline !== undefined && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="absolute bottom-0 right-0 flex size-3.5 items-center justify-center rounded-full border-2 border-background">
                          <Circle
                            className={cn(
                              'size-2 fill-current',
                              otherParty.isOnline ? 'text-green-500' : 'text-muted-foreground',
                            )}
                          />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {otherParty.isOnline ? t('master.status.online') : t('master.status.offline')}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'truncate text-sm',
                      conv.unreadCount > 0 ? 'font-bold' : 'font-medium',
                    )}
                  >
                    {otherParty?.name}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 text-xs',
                      conv.unreadCount > 0 ? 'font-semibold text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {formattedTime}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'truncate text-xs',
                      conv.unreadCount > 0 ? 'font-medium text-foreground' : 'text-muted-foreground',
                      conv.closedAt ? 'max-w-[65%]' : 'max-w-full',
                    )}
                  >
                    {lastMessagePreview}
                  </span>
                  {conv.closedAt && (
                    <Badge variant="destructive" className="shrink-0 text-[9px]">
                      {t('common.closedChat')}
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
