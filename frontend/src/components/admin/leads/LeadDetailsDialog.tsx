import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  Chip,
  IconButton,
  Grid,
  Avatar,
  useTheme,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import MessageIcon from '@mui/icons-material/Message';
import { SlideTransition } from '@/components/admin/users/SlideTransition';
import { StatusChip } from '@/components/ui/StatusChip';
import { mediaUrl } from '@/utils/media';

interface LeadDetailsDialogProps {
  open: boolean;
  lead: any;
  onClose: () => void;
}

export default function LeadDetailsDialog({ open, lead, onClose }: LeadDetailsDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!lead) return null;

  const avatarPath = lead.master?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : lead.master?.avatarUrl;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      TransitionComponent={SlideTransition}
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Lead Details
          </Typography>
          {lead.isPremium && (
            <Chip
              icon={<StarIcon sx={{ fontSize: 16, color: '#fff' }} />}
              label="Premium"
              size="small"
              sx={{
                bgcolor: '#FFB800',
                color: '#fff',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(255, 184, 0, 0.3)',
              }}
            />
          )}
        </Stack>
        <IconButton
          size="small"
          onClick={onClose}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
            },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 3 }}>
        <Stack spacing={3}>
          {/* Lead Status */}
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <StatusChip kind="lead" value={String(lead.status ?? '')} />
          </Box>

          {/* Client Information */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
              Client Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                  <Typography variant="caption" color="text.secondary">
                    Name
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 500, ml: 4.5 }}>
                  {lead.clientName || lead.name || '—'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <PhoneIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                  <Typography variant="caption" color="text.secondary">
                    Phone
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 500, ml: 4.5 }}>
                  {lead.clientPhone || lead.phone || '—'}
                </Typography>
              </Grid>
            </Grid>
          </Box>

          {/* Master Information */}
          {lead.master && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(123, 44, 191, 0.2)' : 'rgba(106, 76, 147, 0.2)',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                Master Information
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  src={avatarUrl}
                  sx={{
                    width: 56,
                    height: 56,
                    background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                    fontSize: '1.2rem',
                    fontWeight: 600,
                    borderRadius: 2,
                    border: avatarUrl ? '2px solid' : 'none',
                    borderColor: avatarUrl ? 'divider' : 'transparent',
                    '& img': {
                      objectFit: 'cover',
                    },
                  }}
                >
                  {!avatarUrl && (lead.master.firstName?.[0]?.toUpperCase() || 'M')}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    {`${lead.master.firstName || ''} ${lead.master.lastName || ''}`.trim() || '—'}
                  </Typography>
                  {lead.master.category && (
                    <Typography variant="caption" color="text.secondary">
                      {lead.master.category.name}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {/* Message */}
          {lead.message && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                <MessageIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Message
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {lead.message}
              </Typography>
            </Box>
          )}

          {/* Timestamps */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Created
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {lead.createdAt
                    ? new Date(lead.createdAt).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—'}
                </Typography>
              </Box>
            </Grid>
            {lead.updatedAt && (
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Updated
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {new Date(lead.updatedAt).toLocaleString('ru-RU', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            borderRadius: 2,
            px: 2,
            '&:hover': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
            },
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
