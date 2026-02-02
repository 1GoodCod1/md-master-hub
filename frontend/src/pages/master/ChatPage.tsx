import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  useMediaQuery,
  alpha,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { ChatList, ChatWindow } from '@/components/chat';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppSelector } from '@/app/hooks';
import { connectChatSocket, disconnectChatSocket } from '@/services/chatSocket';
import { store } from '@/app/store';

export default function ChatPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const currentUser = useAppSelector((state) => state.auth.me);
  const currentUserId = currentUser?.id || '';

  const [selectedConversation, setSelectedConversation] = useState<string | null>(
    conversationId || null,
  );

  // Connect chat socket on mount
  useEffect(() => {
    connectChatSocket(store);
    return () => {
      disconnectChatSocket();
    };
  }, []);

  // Sync with URL
  useEffect(() => {
    if (conversationId && conversationId !== selectedConversation) {
      setSelectedConversation(conversationId);
    }
  }, [conversationId]);

  const handleSelectConversation = (id: string) => {
    setSelectedConversation(id);
    navigate(`/dashboard/chat/${id}`);
  };

  const handleBack = () => {
    setSelectedConversation(null);
    navigate('/dashboard/chat');
  };

  // Mobile: show either list or window
  if (isMobile) {
    return (
      <Box sx={{ height: 'calc(100vh - 120px)' }}>
        <PageHeader
          title={t('dashboard.chat')}
          subtitle={t('dashboard.chatSubtitle')}
        />
        <Paper
          sx={{
            height: 'calc(100% - 80px)',
            mt: 2,
            overflow: 'hidden',
            borderRadius: 3,
          }}
        >
          {selectedConversation ? (
            <ChatWindow
              conversationId={selectedConversation}
              onBack={handleBack}
              currentUserId={currentUserId}
              currentUserRole="MASTER"
            />
          ) : (
            <ChatList
              onSelectConversation={handleSelectConversation}
              selectedConversationId={selectedConversation || undefined}
              userRole="MASTER"
            />
          )}
        </Paper>
      </Box>
    );
  }

  // Desktop: show list and window side by side
  return (
    <Box sx={{ height: 'calc(100vh - 120px)' }}>
      <PageHeader
        title={t('dashboard.chat')}
        subtitle={t('dashboard.chatSubtitle')}
      />
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          mt: 2,
          height: 'calc(100% - 80px)',
        }}
      >
        {/* Conversations list */}
        <Paper
          sx={{
            width: 360,
            flexShrink: 0,
            overflow: 'hidden',
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              p: 2,
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {t('dashboard.allChats')}
            </Typography>
          </Box>
          <Box sx={{ height: 'calc(100% - 60px)', overflow: 'auto' }}>
            <ChatList
              onSelectConversation={handleSelectConversation}
              selectedConversationId={selectedConversation || undefined}
              userRole="MASTER"
            />
          </Box>
        </Paper>

        {/* Chat window */}
        <Paper
          sx={{
            flex: 1,
            overflow: 'hidden',
            borderRadius: 3,
          }}
        >
          {selectedConversation ? (
            <ChatWindow
              conversationId={selectedConversation}
              currentUserId={currentUserId}
              currentUserRole="MASTER"
            />
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 4,
              }}
            >
              <Typography color="text.secondary" textAlign="center">
                {t('dashboard.selectChat')}
              </Typography>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
