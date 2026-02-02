import { Card, CardContent, Stack, Box, Typography, Chip, Button, useTheme, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EmailIcon from '@mui/icons-material/Email';
import { formatDateShort, formatTimeOnly, getLocaleFromLanguage } from '@/utils/date';
import type { LeadCardProps } from '@/types/leads';
import { encodeId } from '@/utils/id-encoder';
import { getLeadStatusColor, getLeadStatusBgColor } from '@/utils/statusColors';
import LeaveReviewButton from './LeaveReviewButton';

export default function LeadCard({ lead, onOpenReviewModal, reviewsSubmittedMasterIds }: LeadCardProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const locale = getLocaleFromLanguage(i18n.language);
  const isDark = theme.palette.mode === 'dark';

  const createdAt = new Date(lead.createdAt);
  const statusColor = getLeadStatusColor(lead.status, isDark);
  const statusBgColor = getLeadStatusBgColor(lead.status, isDark);

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.4)'
            : '0 8px 24px rgba(0, 0, 0, 0.12)',
          borderColor: isDark ? '#ff8a50' : '#4A90E2',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
            <Box sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <MailOutlineOutlinedIcon
                  sx={{
                    fontSize: 20,
                    color: isDark ? '#ff8a50' : '#4A90E2',
                  }}
                />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {lead.master?.firstName} {lead.master?.lastName}
                </Typography>
                <Chip
                  label={t(`leads.${lead.status.toLowerCase()}`)}
                  size="small"
                  sx={{
                    bgcolor: statusBgColor,
                    color: statusColor,
                    fontWeight: 600,
                    border: '1px solid',
                    borderColor: statusColor,
                    '& .MuiChip-label': {
                      px: 1.5,
                    },
                  }}
                />
              </Stack>

              <Typography
                variant="body1"
                sx={{
                  color: 'text.primary',
                  mb: 2,
                  lineHeight: 1.6,
                }}
              >
                {lead.message}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ borderColor: 'divider' }} />

          <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ gap: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <PersonIcon
                sx={{
                  fontSize: 18,
                  color: 'text.secondary',
                }}
              />
              <Typography variant="body2" color="text.secondary">
                <strong>{t('clientDashboard.clientName')}:</strong>{' '}
                {lead.clientName || '—'}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <PhoneIcon
                sx={{
                  fontSize: 18,
                  color: 'text.secondary',
                }}
              />
              <Typography variant="body2" color="text.secondary">
                <strong>{t('clientDashboard.phone')}:</strong>{' '}
                {lead.clientPhone || '—'}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <AccessTimeIcon
                sx={{
                  fontSize: 18,
                  color: 'text.secondary',
                }}
              />
              <Typography variant="body2" color="text.secondary">
                {formatDateShort(createdAt, locale)} {formatTimeOnly(createdAt, locale)}
              </Typography>
            </Stack>
          </Stack>

          {(lead.master?.user?.phone || lead.master?.user?.email) && (
            <>
              <Divider sx={{ borderColor: 'divider' }} />
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                {t('clientDashboard.masterContact')}
              </Typography>
              <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ gap: 2 }}>
                {lead.master?.user?.phone && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PhoneIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      <a href={`tel:${lead.master.user.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {lead.master.user.phone}
                      </a>
                    </Typography>
                  </Stack>
                )}
                {lead.master?.user?.email && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <EmailIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      <a href={`mailto:${lead.master.user.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {lead.master.user.email}
                      </a>
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </>
          )}

          {lead.master && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <LeaveReviewButton
                lead={lead}
                onOpenModal={onOpenReviewModal}
                reviewsSubmittedMasterIds={reviewsSubmittedMasterIds}
                isDark={isDark}
              />
              <Button
                component={RouterLink}
                to={`/masters/${lead.master.slug || encodeId(lead.master.id)}${lead.status === 'CLOSED' ? '?review=1' : ''}`}
                variant="outlined"
                size="small"
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                  },
                }}
              >
                {t('clientDashboard.viewMaster')}
              </Button>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
