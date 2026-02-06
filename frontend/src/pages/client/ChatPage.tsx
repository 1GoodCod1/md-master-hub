import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChatList, ChatWindow } from '@/components/chat';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppSelector } from '@/app/hooks';
import { useIsMdUp } from '@/hooks/useMediaQuery';
import { connectChatSocket, disconnectChatSocket } from '@/services/chatSocket';
import { store } from '@/app/store';
import { Card, CardContent } from '@/components/ui/card';

export default function ClientChatPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const isMdUp = useIsMdUp();

  const currentUser = useAppSelector((state) => state.auth.me);
  const currentUserId = currentUser?.id ?? '';

  const [selectedConversation, setSelectedConversation] = useState<string | null>(conversationId ?? null);

  useEffect(() => {
    connectChatSocket(store);
    return () => {
      disconnectChatSocket();
    };
  }, []);

  useEffect(() => {
    if (conversationId && conversationId !== selectedConversation) {
      setSelectedConversation(conversationId);
    }
  }, [conversationId]);

  const handleSelectConversation = (id: string) => {
    setSelectedConversation(id);
    navigate(`/client-dashboard/chat/${id}`);
  };

  const handleBack = () => {
    setSelectedConversation(null);
    navigate('/client-dashboard/chat');
  };

  const layoutHeight = 'calc(100vh - 120px)';

  if (!isMdUp) {
    return (
      <div className="flex flex-col" style={{ height: layoutHeight }}>
        <PageHeader title={t('clientDashboard.chat')} subtitle={t('clientDashboard.chatSubtitle')} />
        <Card className="mt-4 flex flex-1 flex-col overflow-hidden rounded-xl">
          {selectedConversation ? (
            <ChatWindow
              conversationId={selectedConversation}
              onBack={handleBack}
              currentUserId={currentUserId}
              currentUserRole="CLIENT"
            />
          ) : (
            <div className="flex-1 overflow-auto">
              <ChatList
                onSelectConversation={handleSelectConversation}
                selectedConversationId={selectedConversation ?? undefined}
                userRole="CLIENT"
              />
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" style={{ height: layoutHeight }}>
      <PageHeader title={t('clientDashboard.chat')} subtitle={t('clientDashboard.chatSubtitle')} />
      <div className="flex flex-1 gap-4 overflow-hidden" style={{ minHeight: 0 }}>
        <Card className="flex w-[360px] shrink-0 flex-col overflow-hidden rounded-xl">
          <CardContent className="border-b border-border/50 p-4">
            <h2 className="font-semibold">{t('clientDashboard.myChats')}</h2>
          </CardContent>
          <div className="flex-1 overflow-auto">
            <ChatList
              onSelectConversation={handleSelectConversation}
              selectedConversationId={selectedConversation ?? undefined}
              userRole="CLIENT"
            />
          </div>
        </Card>

        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl">
          {selectedConversation ? (
            <ChatWindow
              conversationId={selectedConversation}
              currentUserId={currentUserId}
              currentUserRole="CLIENT"
            />
          ) : (
            <div className="flex flex-1 items-center justify-center p-6">
              <p className="text-center text-muted-foreground">{t('clientDashboard.selectChat')}</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
