import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Stack,
  TextField,
  Typography,
  useTheme,
  Alert,
  alpha,
  Paper,
  CircularProgress,
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import SendIcon from '@mui/icons-material/Send';
import ChatIcon from '@mui/icons-material/Chat';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { useLeadsSubscribeToAvailabilityMutation, useLeadsActiveToMasterQuery } from '@/features/leads/leadsApi';
import { useCreateConversationMutation, useGetConversationByLeadIdQuery } from '@/features/chat/chatApi';
import { useState } from 'react';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

interface MasterDetailsLeadFormProps {
  isAuthed: boolean;
  role: string | null;
  masterId: string;
  fullName: string;
  leadSubmission: any;
  isMasterAvailable: boolean;
  availabilityStatus: string;
  onShowPremium?: () => void;
}

export const MasterDetailsLeadForm = ({
  isAuthed,
  role,
  masterId,
  leadSubmission,
  isMasterAvailable,
  availabilityStatus,
}: MasterDetailsLeadFormProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const accent = theme.palette.primary.main;
  const navigate = useNavigate();
  const [subscribeToAvailability, { isLoading: isSubscribing }] = useLeadsSubscribeToAvailabilityMutation();
  const [subscribed, setSubscribed] = useState(false);

  const { attach, setAttach, handleSendLead, isLoading: isSubmitting, submittedLeadId, resetSubmittedLead } = leadSubmission;

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [message, setMessage] = useState('');

  const userId = useAppSelector((state) => state.auth.me?.id ?? '');
  const { data: activeLeadData } = useLeadsActiveToMasterQuery(
    { masterId, userId },
    { skip: !isAuthed || role !== 'CLIENT' || !userId },
  );
  const rawLead = activeLeadData?.data ?? activeLeadData;
  const activeLead =
    rawLead && typeof rawLead === 'object' && rawLead !== null && 'id' in rawLead ? rawLead : null;

  const [createConversation, { isLoading: isCreatingChat }] = useCreateConversationMutation();
  const { data: existingConversation } = useGetConversationByLeadIdQuery(submittedLeadId || activeLead?.id || '', {
    skip: !submittedLeadId && !activeLead?.id,
  });

  const handleOpenChat = async () => {
    if (!submittedLeadId) return;

    try {
      if (existingConversation) {
        navigate(`/client-dashboard/chat/${existingConversation.id}`);
        return;
      }

      const conversation = await createConversation({ leadId: submittedLeadId }).unwrap();
      navigate(`/client-dashboard/chat/${conversation.id}`);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to open chat');
    }
  };

  const handleSendAnother = () => {
    resetSubmittedLead();
    setClientName('');
    setClientPhone('');
    setMessage('');
  };

  const handleSubmitLead = async () => {
    try {
      await handleSendLead({ clientName, clientPhone, message });
      setClientName('');
      setClientPhone('');
      setMessage('');
    } catch {
      // Keep form values on error
    }
  };

  const handleSubscribe = async () => {
    try {
      await subscribeToAvailability({ masterId }).unwrap();
      setSubscribed(true);
      toast.success(t('masterDetails.subscribedToNotifications', 'You will be notified when this master becomes available'));
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to subscribe');
    }
  };

  const handleOpenActiveChat = async () => {
    if (!activeLead?.id) return;

    try {
      if (existingConversation?.id) {
        navigate(`/client-dashboard/chat/${existingConversation.id}`);
        return;
      }

      const conversation = await createConversation({ leadId: activeLead.id }).unwrap();
      navigate(`/client-dashboard/chat/${conversation.id}`);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Не удалось открыть чат');
    }
  };

  if (activeLead && !submittedLeadId) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: `0 8px 32px ${alpha(theme.palette.warning.main, 0.08)}`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: `linear-gradient(90deg, ${theme.palette.warning.main} 0%, ${alpha(theme.palette.warning.main, 0.5)} 100%)`,
          },
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              bgcolor: alpha(theme.palette.warning.main, 0.1),
              color: theme.palette.warning.main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <AccessTimeIcon sx={{ fontSize: 40 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.02em' }}>
            У вас есть активная заявка
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
            Вы уже отправили заявку этому мастеру. Дождитесь её завершения, прежде чем отправлять новую.
          </Typography>
          
          <Stack spacing={2}>
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleOpenActiveChat}
              disabled={isCreatingChat}
              startIcon={isCreatingChat ? <CircularProgress size={18} color="inherit" /> : <ChatIcon />}
              sx={{
                fontWeight: 600,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                boxShadow: `0 4px 14px ${alpha(accent, 0.35)}`,
                '&:hover': {
                  boxShadow: `0 6px 20px ${alpha(accent, 0.45)}`,
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s',
              }}
            >
              Перейти в чат с мастером
            </Button>

            <Button
              variant="outlined"
              size="large"
              fullWidth
              onClick={() => navigate('/client-dashboard/leads')}
              sx={{
                fontWeight: 600,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                borderColor: alpha(theme.palette.divider, 0.3),
                '&:hover': {
                  borderColor: accent,
                  bgcolor: alpha(accent, 0.04),
                },
              }}
            >
              Мои заявки
            </Button>
          </Stack>
        </Box>
      </Paper>
    );
  }

  // Success state after lead submission
  if (submittedLeadId) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: `0 8px 32px ${alpha(accent, 0.08)}`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: `linear-gradient(90deg, ${theme.palette.success.main} 0%, ${alpha(theme.palette.success.main, 0.5)} 100%)`,
          },
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              bgcolor: alpha(theme.palette.success.main, 0.1),
              color: theme.palette.success.main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 40 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.02em' }}>
            {t('masterDetails.leadSentTitle', 'Заявка отправлена!')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
            {t('masterDetails.leadSentDesc', 'Мастер получил вашу заявку. Вы можете начать чат для обсуждения деталей.')}
          </Typography>
          
          <Stack spacing={2}>
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleOpenChat}
              disabled={isCreatingChat}
              startIcon={isCreatingChat ? <CircularProgress size={18} color="inherit" /> : <ChatIcon />}
              sx={{
                fontWeight: 600,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                boxShadow: `0 4px 14px ${alpha(accent, 0.35)}`,
                '&:hover': {
                  boxShadow: `0 6px 20px ${alpha(accent, 0.45)}`,
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s',
              }}
            >
              {t('masterDetails.openChat', 'Открыть чат с мастером')}
            </Button>
            
            <Button
              variant="outlined"
              size="large"
              fullWidth
              onClick={handleSendAnother}
              sx={{
                fontWeight: 600,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                borderColor: 'divider',
                '&:hover': {
                  borderColor: accent,
                  bgcolor: alpha(accent, 0.04),
                },
              }}
            >
              {t('masterDetails.sendAnother', 'Отправить ещё заявку')}
            </Button>
          </Stack>
        </Box>
      </Paper>
    );
  }

  // Мастер, смотрящий чужую анкету, не видит призыв «Станьте клиентом»
  if (role === 'MASTER') {
    return null;
  }

  if (!isAuthed || role !== 'CLIENT') {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: `0 8px 32px ${alpha(accent, 0.08)}`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: `linear-gradient(90deg, ${accent} 0%, ${alpha(accent, 0.5)} 100%)`,
          },
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: 2,
              bgcolor: alpha(accent, 0.1),
              color: accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <FavoriteIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.02em' }}>
            {t('masterDetails.becomeClientTitle')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
            {t('masterDetails.becomeClientDesc')}
          </Typography>
          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={() => navigate('/register')}
            endIcon={<SendIcon sx={{ fontSize: 18 }} />}
            sx={{
              fontWeight: 600,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              boxShadow: `0 4px 14px ${alpha(accent, 0.35)}`,
              '&:hover': {
                boxShadow: `0 6px 20px ${alpha(accent, 0.45)}`,
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s',
            }}
          >
            {t('masterDetails.registerAsClient')}
          </Button>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: `0 8px 32px ${alpha(accent, 0.08)}`,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${accent} 0%, ${alpha(accent, 0.5)} 100%)`,
        },
      }}
    >
      <Stack spacing={2}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
            {t('masterDetails.sendLead')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {t('masterDetails.sendLeadSubtitle')}
          </Typography>
        </Box>

        {!isMasterAvailable && (
          <Alert
            severity="warning"
            variant="outlined"
            sx={{ borderRadius: 2 }}
            action={
              !subscribed && (
                <Button
                  color="inherit"
                  size="small"
                  onClick={handleSubscribe}
                  disabled={isSubscribing}
                  startIcon={<NotificationsActiveIcon />}
                  sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                  {t('masterDetails.subscribeNotify', 'Notify me')}
                </Button>
              )
            }
          >
            <Typography variant="body2" fontWeight={600}>
              {availabilityStatus === 'BUSY'
                ? t('masterDetails.masterBusyAlert', 'Master is currently busy')
                : availabilityStatus === 'OFFLINE'
                  ? t('masterDetails.masterOfflineAlert', 'Master is offline')
                  : t('masterDetails.masterFullAlert', 'Master has reached maximum leads')}
            </Typography>
            {subscribed && (
              <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                ✓ {t('masterDetails.subscriptionConfirmed', 'You will be notified when available')}
              </Typography>
            )}
          </Alert>
        )}

        <TextField
          id="lead_name"
          label={t('masterDetails.yourName')}
          fullWidth
          disabled={!isMasterAvailable}
          size="small"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              bgcolor: 'background.default',
              '&:hover fieldset': { borderColor: accent },
              '&.Mui-focused fieldset': { borderColor: accent },
            },
          }}
        />
        <TextField
          id="lead_phone"
          label={t('masterDetails.phone')}
          fullWidth
          disabled={!isMasterAvailable}
          size="small"
          value={clientPhone}
          onChange={(e) => setClientPhone(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              bgcolor: 'background.default',
              '&:hover fieldset': { borderColor: accent },
              '&.Mui-focused fieldset': { borderColor: accent },
            },
          }}
        />
        <TextField
          id="lead_message"
          label={t('masterDetails.message')}
          fullWidth
          multiline
          minRows={3}
          disabled={!isMasterAvailable}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              bgcolor: 'background.default',
              '&:hover fieldset': { borderColor: accent },
              '&.Mui-focused fieldset': { borderColor: accent },
            },
          }}
        />
        <Button
          variant="outlined"
          component="label"
          startIcon={<AttachFileIcon />}
          disabled={!isMasterAvailable}
          sx={{
            borderColor: 'divider',
            borderRadius: 2,
            textTransform: 'none',
            '&:hover': {
              borderColor: accent,
              bgcolor: alpha(accent, 0.04),
            },
          }}
        >
          Attach files (max 10)
          <input
            hidden
            type="file"
            multiple
            onChange={(e) => {
              const list = Array.from(e.target.files ?? []);
              const currentCount = attach.length;
              const remaining = 10 - currentCount;
              if (remaining <= 0) {
                toast.error('Maximum 10 files allowed');
                return;
              }
              if (list.length > remaining) {
                toast(`Only ${remaining} more file(s) can be added. ${list.length - remaining} file(s) were ignored.`, {
                  icon: '⚠️',
                  duration: 4000,
                });
              }
              const next = list.slice(0, remaining);
              setAttach([...attach, ...next]);
              e.target.value = '';
            }}
          />
        </Button>

        {attach.length > 0 && (
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: alpha(accent, 0.04),
              border: '1px solid',
              borderColor: alpha(accent, 0.15),
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 600, color: accent, display: 'block', mb: 1 }}>
              {attach.length} file(s) selected
            </Typography>
            <List dense sx={{ p: 0 }}>
              {attach.map((file: any, index: number) => (
                <ListItem
                  key={index}
                  sx={{
                    bgcolor: 'background.paper',
                    borderRadius: 1,
                    mb: 0.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { mb: 0 },
                  }}
                >
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {file.name}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {(file.size / 1024).toFixed(1)} KB
                      </Typography>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton size="small" onClick={() => setAttach(attach.filter((_: any, i: number) => i !== index))} sx={{ color: 'text.secondary' }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={handleSubmitLead}
          disabled={isSubmitting || !isMasterAvailable || !clientPhone.trim()}
          startIcon={<SendIcon />}
          sx={{
            fontWeight: 600,
            py: 1.5,
            borderRadius: 2,
            textTransform: 'none',
            boxShadow: `0 4px 14px ${alpha(accent, 0.35)}`,
            '&:hover:not(:disabled)': {
              boxShadow: `0 6px 20px ${alpha(accent, 0.45)}`,
              transform: 'translateY(-1px)',
            },
            transition: 'all 0.2s',
          }}
        >
          {isSubmitting ? t('masterDetails.sendSending') : t('masterDetails.send')}
        </Button>
      </Stack>
    </Paper>
  );
};
