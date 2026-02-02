import { Box, Button, Divider, Stack, Typography, Chip, Grid, Card, CardMedia, Paper, Container, CircularProgress, alpha } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import MessageIcon from '@mui/icons-material/Message';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ChatIcon from '@mui/icons-material/Chat';
import { useParams, Link as RouterLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useLeadsByIdQuery } from '@/features/leads/leadsApi';
import { useCreateConversationMutation, useGetConversationByLeadIdQuery } from '@/features/chat/chatApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { mediaUrl } from '@/utils/media';

function unwrapLead(data: any) {
  return data?.data ?? data;
}

import { decodeId } from '@/utils/id-encoder';

export default function LeadDetailsPage() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const encodedId = id ?? '';
  const decodedId = decodeId(encodedId);
  const leadId = decodedId || encodedId;
  
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(leadId);
  const isValidId = isUuid || decodedId !== null;

  const q = useLeadsByIdQuery({ id: leadId }, { skip: !isValidId });
  const { data: existingConversation } = useGetConversationByLeadIdQuery(leadId, { skip: !isValidId });
  const [createConversation, { isLoading: isCreatingChat }] = useCreateConversationMutation();

  const handleOpenChat = async () => {
    try {
      if (existingConversation) {
        navigate(`/dashboard/chat/${existingConversation.id}`);
        return;
      }
      const conversation = await createConversation({ leadId }).unwrap();
      navigate(`/dashboard/chat/${conversation.id}`);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to open chat');
    }
  };

  if (!leadId || !isValidId) return <ErrorState error={{ message: t('leads.invalidLeadId') } as any} onRetry={() => {}} />;
  if (q.isLoading) return <LoadingState label={t('leads.loadingLead')} />;
  if (q.isError) return <ErrorState error={q.error as any} onRetry={q.refetch} />;

  const lead: any = unwrapLead(q.data);

  const files = Array.isArray(lead?.files) ? lead.files : [];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('leads.leadDetailsTitle', { id: String(lead?.id ?? '').slice(0, 8) })}
        subtitle={lead?.createdAt ? formatDateTimeString(lead.createdAt, getLocaleFromLanguage(i18n.language)) : ''}
        crumbs={[
          { label: t('dashboard.title'), to: '/dashboard' },
          { label: t('leads.title'), to: '/dashboard/leads' },
          { label: t('leads.details') },
        ]}
        actions={
          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              onClick={handleOpenChat}
              disabled={isCreatingChat}
              startIcon={isCreatingChat ? <CircularProgress size={16} color="inherit" /> : <ChatIcon />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.35)}`,
                '&:hover': {
                  boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.45)}`,
                },
              }}
            >
              {existingConversation ? t('leads.openChat') : t('leads.startChat')}
            </Button>
            <Button 
              component={RouterLink} 
              to="/dashboard/leads" 
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              {t('common.back')}
            </Button>
          </Stack>
        }
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {/* Client Card */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.palette.mode === 'dark' 
                ? '0 4px 20px rgba(0,0,0,0.3)' 
                : '0 4px 20px rgba(0,0,0,0.08)',
              mb: 3,
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 3,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <PersonIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {t('leads.client')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  {t('leads.contactDetails')}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ px: { xs: 3, sm: 4 }, py: 3 }}>
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                    {lead?.clientName?.trim() ||
                      (lead?.client && [lead.client.firstName, lead.client.lastName].filter(Boolean).join(' ').trim()) ||
                      t('leads.client')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon sx={{ fontSize: 18, color: 'text.secondary', opacity: 0.7 }} />
                    <Typography variant="body1" color="text.secondary">
                      {lead?.clientPhone || '—'}
                    </Typography>
                  </Box>
                </Box>

                <Divider />

                <Stack direction="row" spacing={1.5} flexWrap="wrap" sx={{ gap: 1 }}>
                  <StatusChip kind="lead" value={lead?.status} />
                  {typeof lead?.spamScore === 'number' ? (
                    <Chip 
                      size="small" 
                      label={t('leads.spamScore', { score: lead.spamScore })}
                      sx={{ fontWeight: 600 }}
                    />
                  ) : null}
                </Stack>
              </Stack>
            </Box>
          </Paper>

          {/* Message Card */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.palette.mode === 'dark' 
                ? '0 4px 20px rgba(0,0,0,0.3)' 
                : '0 4px 20px rgba(0,0,0,0.08)',
              mb: 3,
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 3,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <MessageIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {t('leads.message')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  {t('leads.clientRequest')}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ px: { xs: 3, sm: 4 }, py: 3 }}>
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  backgroundColor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body1" sx={{ fontWeight: 500, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                  {lead?.message || '—'}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {/* Files Card */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              bgcolor: 'background.paper',
              boxShadow: (theme) => theme.palette.mode === 'dark' 
                ? '0 4px 20px rgba(0,0,0,0.3)' 
                : '0 4px 20px rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 3,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <AttachFileIcon sx={{ color: 'primary.main', opacity: 0.8 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {t('leads.files')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  {t('leads.attachmentsCount', { current: files.length, limit: 10 })}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ px: { xs: 3, sm: 4 }, py: 3 }}>
              {!files.length ? (
                <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  {t('leads.noFilesAttached')}
                </Typography>
              ) : (
                <Grid container spacing={2}>
                  {files.map((x: any) => {
                    const f = x?.file ?? x;
                    const url = mediaUrl(f?.path);

                    const isImage =
                      typeof f?.mimetype === 'string' 
                        ? f.mimetype.startsWith('image/') 
                        : /\.(png|jpe?g|webp|gif)$/i.test(String(f?.path));

                    return (
                      <Grid item xs={12} sm={6} md={4} key={f?.id ?? x?.id}>
                        <Card 
                          variant="outlined" 
                          sx={{ 
                            borderRadius: 3, 
                            overflow: 'hidden',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                              transform: 'translateY(-2px)',
                            },
                          }}
                        >
                          {isImage ? (
                            <CardMedia
                              component="img"
                              height={180}
                              image={url}
                              alt={f?.filename ?? 'file'}
                              sx={{ 
                                objectFit: 'cover', 
                                cursor: 'pointer',
                                transition: 'transform 0.2s ease',
                                '&:hover': {
                                  transform: 'scale(1.05)',
                                },
                              }}
                              onClick={() => window.open(url, '_blank')}
                            />
                          ) : (
                            <Box
                              sx={{
                                height: 180,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'action.hover',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s ease',
                                '&:hover': {
                                  bgcolor: 'action.selected',
                                },
                              }}
                              onClick={() => window.open(url, '_blank')}
                            >
                              <Stack spacing={1} alignItems="center">
                                <AttachFileIcon sx={{ fontSize: 40, color: 'text.secondary', opacity: 0.5 }} />
                                <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 220 }} noWrap title={f?.filename}>
                                  {f?.filename ?? 'Attachment'}
                                </Typography>
                              </Stack>
                            </Box>
                          )}

                          <Box sx={{ p: 2 }}>
                            <Typography variant="body2" fontWeight={700} noWrap title={f?.filename} sx={{ mb: 0.5 }}>
                              {f?.filename ?? 'Attachment'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
                              {typeof f?.size === 'number' ? `${Math.round(f.size / 1024)} KB` : '—'}
                            </Typography>

                            <Stack direction="row" spacing={1}>
                              <Button 
                                size="small" 
                                variant="outlined" 
                                startIcon={<OpenInNewIcon />}
                                onClick={() => window.open(url, '_blank')}
                                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                              >
                                {t('common.open')}
                              </Button>
                              <Button
                                size="small"
                                variant="text"
                                startIcon={<ContentCopyIcon />}
                                onClick={() => {
                                  navigator.clipboard.writeText(url);
                                  toast.success(t('common.copied'));
                                }}
                                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                              >
                                {t('common.copyLink')}
                              </Button>
                            </Stack>
                          </Box>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
