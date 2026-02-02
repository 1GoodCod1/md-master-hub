import { Badge, IconButton, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ChatIcon from '@mui/icons-material/Chat';
import { useGetUnreadCountQuery } from '@/features/chat/chatApi';
import { useNavigate } from 'react-router-dom';

interface ChatBadgeProps {
  dashboardPath: string;
}

export default function ChatBadge({ dashboardPath }: ChatBadgeProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data } = useGetUnreadCountQuery(undefined, {
    pollingInterval: 30000, 
  });

  const unreadCount = data?.count || 0;

  return (
    <Tooltip title={unreadCount > 0 ? t('common.unreadCount', { count: unreadCount }) : t('common.chats')}>
      <IconButton
        color="inherit"
        onClick={() => navigate(`${dashboardPath}/chat`)}
      >
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <ChatIcon />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
