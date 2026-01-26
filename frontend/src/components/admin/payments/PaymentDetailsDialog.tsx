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
import PaymentIcon from '@mui/icons-material/Payment';
import CloseIcon from '@mui/icons-material/Close';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { SlideTransition } from '@/components/admin/users/SlideTransition';
import { StatusChip } from '@/components/ui/StatusChip';
import { mediaUrl } from '@/utils/media';

interface PaymentDetailsDialogProps {
  open: boolean;
  payment: any;
  onClose: () => void;
}

export default function PaymentDetailsDialog({
  open,
  payment,
  onClose,
}: PaymentDetailsDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!payment) return null;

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
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
              boxShadow: '0 3px 10px rgba(39, 174, 96, 0.4)',
            }}
          >
            <PaymentIcon sx={{ fontSize: 24, color: '#fff' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Payment Details
          </Typography>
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
          {/* Payment Status and Amount */}
          <Stack direction="row" alignItems="center" justifyContent="center" spacing={2} flexWrap="wrap">
            <StatusChip kind="payment" value={String(payment.status ?? '')} />
            <Chip
              icon={<AttachMoneyIcon sx={{ fontSize: 18 }} />}
              label={`${payment.amount || 0} ${payment.currency || 'MDL'}`}
              sx={{
                bgcolor: isDark ? '#27AE60' : '#2ECC71',
                color: '#fff',
                fontWeight: 700,
                fontSize: '1rem',
                height: 40,
                px: 2,
                boxShadow: '0 3px 10px rgba(39, 174, 96, 0.3)',
              }}
            />
            {(() => {
              const tariff = payment.tariffType || payment.plan || payment.type || 'BASIC';
              const tariffUpper = String(tariff).toUpperCase();
              return (
                <Chip
                  icon={<WorkspacePremiumIcon sx={{ fontSize: 18 }} />}
                  label={tariffUpper}
                  sx={{
                    bgcolor: tariffUpper === 'VIP' 
                      ? '#DC143C' 
                      : tariffUpper === 'PREMIUM'
                      ? '#F39C12'
                      : '#4A90E2',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    height: 36,
                    px: 2,
                    boxShadow: tariffUpper === 'VIP' 
                      ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                      : tariffUpper === 'PREMIUM'
                      ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                      : '0 2px 8px rgba(74, 144, 226, 0.3)',
                  }}
                />
              );
            })()}
          </Stack>

          {/* Master Information */}
          {payment.master && (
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
                {(() => {
                  const avatarPath = payment.master.avatarFile?.path;
                  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : payment.master.avatarUrl;
                  return (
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
                      {!avatarUrl && (payment.master.firstName?.[0]?.toUpperCase() || 'M')}
                    </Avatar>
                  );
                })()}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    {`${payment.master.firstName || ''} ${payment.master.lastName || ''}`.trim() || '—'}
                  </Typography>
                  {payment.master.user?.email && (
                    <Typography variant="caption" color="text.secondary">
                      {payment.master.user.email}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {/* Payment Details */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
              Payment Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Payment ID
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                  {payment.id.slice(0, 20)}...
                </Typography>
              </Grid>
              {payment.stripeSessionId && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Stripe Session ID
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                    {payment.stripeSessionId.slice(0, 30)}...
                  </Typography>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Amount
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#27AE60' : '#2ECC71', fontSize: '1.1rem' }}>
                  {payment.amount || 0} {payment.currency || 'MDL'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Type
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {payment.type || 'SUBSCRIPTION'}
                </Typography>
              </Grid>
            </Grid>
          </Box>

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
                  {payment.createdAt 
                    ? new Date(payment.createdAt).toLocaleString('ru-RU', {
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
            {payment.updatedAt && (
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
                    {new Date(payment.updatedAt).toLocaleString('ru-RU', {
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
