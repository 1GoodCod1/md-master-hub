import { useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Stack,
  IconButton,
  Skeleton,
  alpha,
  Chip,
  Alert,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useTranslation } from 'react-i18next';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import {
  useGetMessagesQuery,
  useGetConversationQuery,
  useSendMessageMutation,
  useMarkAsReadMutation,
  type ChatMessage as ChatMessageType,
} from '@/features/chat/chatApi';
import {
  setActiveConversation,
  selectTypingUsers,
  markConversationRead,
} from '@/features/chat/chatSlice';
import { getFileUrl, getOtherPartyFromConversation, isValidConversationId } from '@/utils/chat';
import { joinConversation, leaveConversation, sendTyping, markAsReadWs } from '@/services/chatSocket';
import type { ChatWindowProps } from '@/types/chat';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { OnlineStatusBadge } from '@/components/ui/OnlineStatusBadge';

export default function ChatWindow({
  conversationId,
  onBack,
  currentUserRole,
}: ChatWindowProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef<string | null>(null);
  const lastMarkedRef = useRef<string | null>(null);
  const accent = theme.palette.primary.main;
  const isValid = isValidConversationId(conversationId);
  const validConversationId = isValid ? conversationId : undefined;

  const typingUsers = useAppSelector(selectTypingUsers(validConversationId ?? ''));

  const { data: conversation, isLoading: loadingConversation } = useGetConversationQuery(
    validConversationId ?? '',
    { skip: !isValid }
  );
  const { data: messagesData, isLoading: loadingMessages } = useGetMessagesQuery(
    { id: validConversationId ?? '', page: 1, limit: 100 },
    { skip: !isValid }
  );
  const [sendMessage] = useSendMessageMutation();
  const [markAsRead] = useMarkAsReadMutation();

  useEffect(() => {
    if (!isValid || !validConversationId) return;
    dispatch(setActiveConversation(validConversationId));
    joinConversation(validConversationId);
    return () => {
      dispatch(setActiveConversation(null));
      leaveConversation(validConversationId);
    };
  }, [validConversationId, isValid, dispatch]);

  useEffect(() => {
    if (!isValid || !validConversationId) return;
    if (lastMarkedRef.current === validConversationId) return;
    lastMarkedRef.current = validConversationId;
    markAsRead(validConversationId);
    dispatch(markConversationRead(validConversationId));
    markAsReadWs(validConversationId);
  }, [validConversationId, isValid, markAsRead, dispatch]);

  useEffect(() => {
    const messages = messagesData?.messages ?? [];
    if (messages.length === 0) return;
    const conversationKey = validConversationId ?? '';
    const alreadyScrolled = didInitialScrollRef.current === conversationKey;
    if (!alreadyScrolled) {
      didInitialScrollRef.current = conversationKey;
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [messagesData?.messages, validConversationId]);

  const handleSend = async (content: string, fileIds?: string[]) => {
    if (!isValid || !validConversationId || !canSendMessages) return;
    try {
      await sendMessage({
        conversationId: validConversationId,
        content,
        fileIds,
      }).unwrap();
    } catch {

    }
  };

  const handleTyping = (isTyping: boolean) => {
    if (!isValid || !validConversationId) return;
    sendTyping(validConversationId, isTyping);
  };

  if (!isValid) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha(theme.palette.background.default, 0.5),
        }}
      >
        <Typography variant="body1" color="text.secondary">
          {t('common.selectChatToStart')}
        </Typography>
      </Box>
    );
  }

  const otherParty = useMemo(
    () => getOtherPartyFromConversation(conversation ?? null, currentUserRole),
    [conversation, currentUserRole]
  );

  const leadStatus = conversation?.lead?.status;
  const isLeadActive = leadStatus && ['NEW', 'IN_PROGRESS'].includes(String(leadStatus));
  const canSendMessages = !conversation?.closedAt && Boolean(isLeadActive);

  const messages = messagesData?.messages || [];

  if (loadingConversation) {
    return (
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Skeleton variant="circular" width={40} height={40} />
            <Box>
              <Skeleton width={120} height={20} />
              <Skeleton width={80} height={16} />
            </Box>
          </Stack>
        </Box>
        <Box sx={{ flex: 1, p: 2 }}>
          {[1, 2, 3].map((i) => (
            <Box key={i} sx={{ mb: 2 }}>
              <Skeleton
                variant="rounded"
                width={i % 2 === 0 ? '60%' : '45%'}
                height={60}
                sx={{ ml: i % 2 === 0 ? 'auto' : 0 }}
              />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: theme.palette.background.default,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          bgcolor: theme.palette.background.paper,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {onBack && (
            <IconButton onClick={onBack} edge="start">
              <ArrowBackIcon />
            </IconButton>
          )}

          <Avatar
            src={otherParty?.avatar ? getFileUrl(otherParty.avatar) : undefined}
            sx={{
              width: 44,
              height: 44,
              bgcolor: alpha(accent, 0.15),
              color: accent,
            }}
          >
            {otherParty?.name?.[0]?.toUpperCase()}
          </Avatar>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {otherParty?.name}
            </Typography>
            {typingUsers.length > 0 ? (
              <Typography
                variant="caption"
                sx={{ color: accent, fontStyle: 'italic' }}
              >
                {t('common.typing')}
              </Typography>
            ) : conversation?.closedAt ? (
              <Chip
                size="small"
                label={t('common.closedChat')}
                sx={{
                  height: 18,
                  fontSize: 10,
                  bgcolor: alpha(theme.palette.error.main, 0.1),
                  color: theme.palette.error.main,
                }}
              />
            ) : currentUserRole === 'CLIENT' && otherParty ? (
              <OnlineStatusBadge
                isOnline={otherParty.isOnline}
                lastActivityAt={otherParty.lastActivityAt}
                variant="text"
                size="small"
              />
            ) : null}
          </Box>

          <IconButton>
            <MoreVertIcon />
          </IconButton>
        </Stack>
      </Box>

      {/* Messages */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          py: 2,
          bgcolor:
            theme.palette.mode === 'dark'
              ? alpha(theme.palette.common.white, 0.02)
              : alpha(theme.palette.common.black, 0.02),
        }}
      >
        {loadingMessages ? (
          <Box sx={{ p: 2 }}>
            {[1, 2, 3, 4].map((i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <Skeleton
                  variant="rounded"
                  width={i % 2 === 0 ? '60%' : '50%'}
                  height={50}
                  sx={{ ml: i % 2 === 0 ? 'auto' : 0 }}
                />
              </Box>
            ))}
          </Box>
        ) : messages.length === 0 ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 3,
            }}
          >
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
            >
              {t('common.firstMessage')}
            </Typography>
          </Box>
        ) : (
          <>
            {messages.map((msg: ChatMessageType, index: number) => {
              const isOwn =
                (currentUserRole === 'CLIENT' && msg.senderType === 'CLIENT') ||
                (currentUserRole === 'MASTER' && msg.senderType === 'MASTER');

              const showAvatar =
                index === 0 ||
                messages[index - 1].senderType !== msg.senderType;

              return (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  isOwn={isOwn}
                  showAvatar={showAvatar}
                  avatarUrl={
                    isOwn
                      ? undefined
                      : otherParty?.avatar
                  }
                  senderName={isOwn ? 'Я' : otherParty?.name}
                />
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </Box>

      {/* Input */}
      {canSendMessages && (
        <ChatInput
          onSend={handleSend}
          onTyping={handleTyping}
          disabled={loadingMessages}
        />
      )}

      {!canSendMessages && conversation?.closedAt && (
        <Box
          sx={{
            p: 2,
            textAlign: 'center',
            borderTop: `1px solid ${theme.palette.divider}`,
            bgcolor: alpha(theme.palette.warning.main, 0.1),
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {t('common.chatClosed')}
          </Typography>
        </Box>
      )}

      {!canSendMessages && !conversation?.closedAt && !isLeadActive && (
        <Alert
          severity="warning"
          sx={{
            m: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }} gutterBottom>
            {currentUserRole === 'MASTER'
              ? t('common.chatNoActiveLeadMaster')
              : t('common.chatNoActiveLead')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {currentUserRole === 'MASTER'
              ? t('common.chatNoActiveLeadHintMaster')
              : t('common.chatNoActiveLeadHint')}
          </Typography>
        </Alert>
      )}
    </Box>
  );
}
