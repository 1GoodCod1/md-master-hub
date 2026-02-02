import {
  Box,
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Badge,
  Skeleton,
  alpha,
  Chip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { useGetConversationsQuery, type Conversation } from '@/features/chat/chatApi';
import { env } from '@/services/env';

interface ChatListProps {
  onSelectConversation: (conversationId: string) => void;
  selectedConversationId?: string;
  userRole: 'CLIENT' | 'MASTER';
}

function getFileUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${env.apiUrl?.replace('/api', '')}${path.startsWith('/') ? '' : '/'}${path}`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (diffDays === 1) {
    return 'Вчера';
  }
  if (diffDays < 7) {
    return date.toLocaleDateString('ru-RU', { weekday: 'short' });
  }
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
}

function truncateMessage(text: string, maxLength: number = 50): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export default function ChatList({
  onSelectConversation,
  selectedConversationId,
  userRole,
}: ChatListProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const accent = theme.palette.primary.main;
  const ns = userRole === 'CLIENT' ? 'clientDashboard' : 'dashboard';

  const { data: conversationsData, isLoading } = useGetConversationsQuery();

  const conversations = Array.isArray(conversationsData) ? conversationsData : [];

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        {[1, 2, 3, 4].map((i) => (
          <Box key={i} sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Skeleton variant="circular" width={48} height={48} />
            <Box sx={{ flex: 1 }}>
              <Skeleton width="60%" height={20} />
              <Skeleton width="80%" height={16} sx={{ mt: 0.5 }} />
            </Box>
          </Box>
        ))}
      </Box>
    );
  }

  if (conversations.length === 0) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 4,
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: alpha(accent, 0.1),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
          }}
        >
          <ChatBubbleOutlineIcon sx={{ fontSize: 36, color: accent }} />
        </Box>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {t(`${ns}.noActiveChats`)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t(`${ns}.noActiveChatsHint`)}
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ py: 0 }}>
      {conversations.map((conv: Conversation) => {
        const isSelected = conv.id === selectedConversationId;
        
        const otherParty =
          userRole === 'MASTER'
            ? {
                name: conv.lead.clientName || conv.clientPhone || 'Клиент',
                avatar: conv.client?.avatarFile?.path,
              }
            : {
                name: `${conv.master.firstName} ${conv.master.lastName}`,
                avatar: conv.master.avatarFile?.path,
              };

        const lastMessagePreview = conv.lastMessage
          ? truncateMessage(conv.lastMessage.content)
          : conv.lead.message
            ? truncateMessage(conv.lead.message)
            : 'Начните общение...';

        const lastMessageTime = conv.lastMessage?.createdAt || conv.createdAt;

        return (
          <ListItemButton
            key={conv.id}
            onClick={() => onSelectConversation(conv.id)}
            selected={isSelected}
            sx={{
              py: 1.5,
              px: 2,
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
              '&.Mui-selected': {
                bgcolor: alpha(accent, 0.08),
                '&:hover': {
                  bgcolor: alpha(accent, 0.12),
                },
              },
              '&:hover': {
                bgcolor: alpha(theme.palette.action.hover, 0.5),
              },
            }}
          >
            <ListItemAvatar>
              <Badge
                badgeContent={conv.unreadCount}
                color="primary"
                max={99}
                sx={{
                  '& .MuiBadge-badge': {
                    fontSize: 10,
                    height: 18,
                    minWidth: 18,
                  },
                }}
              >
                <Avatar
                  src={otherParty.avatar ? getFileUrl(otherParty.avatar) : undefined}
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: alpha(accent, 0.15),
                    color: accent,
                    fontWeight: 600,
                  }}
                >
                  {otherParty.name?.[0]?.toUpperCase()}
                </Avatar>
              </Badge>
            </ListItemAvatar>

            <ListItemText
              sx={{ ml: 1 }}
              primary={
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: conv.unreadCount > 0 ? 700 : 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '70%',
                    }}
                  >
                    {otherParty.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: conv.unreadCount > 0 ? accent : 'text.secondary',
                      fontWeight: conv.unreadCount > 0 ? 600 : 400,
                      flexShrink: 0,
                    }}
                  >
                    {formatDate(lastMessageTime)}
                  </Typography>
                </Box>
              }
              secondary={
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mt: 0.25,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: conv.unreadCount > 0 ? 'text.primary' : 'text.secondary',
                      fontWeight: conv.unreadCount > 0 ? 500 : 400,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: conv.closedAt ? '65%' : '100%',
                    }}
                  >
                    {lastMessagePreview}
                  </Typography>
                  {conv.closedAt && (
                    <Chip
                      size="small"
                      label={t('common.closedChat')}
                      sx={{
                        height: 16,
                        fontSize: 9,
                        ml: 1,
                        bgcolor: alpha(theme.palette.error.main, 0.1),
                        color: theme.palette.error.main,
                      }}
                    />
                  )}
                </Box>
              }
            />
          </ListItemButton>
        );
      })}
    </List>
  );
}
