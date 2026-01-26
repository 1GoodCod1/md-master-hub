import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Grid,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import PendingIcon from '@mui/icons-material/Pending';
import { mediaUrl } from '@/utils/media';
import { getRoleGradient, getRoleColor, formatRole } from '@/utils/userUtils';

interface UserDetailsDialogProps {
  open: boolean;
  user: any;
  onClose: () => void;
  onVerify: () => void;
  onBan: () => void;
}

export default function UserDetailsDialog({
  open,
  user,
  onClose,
  onVerify,
  onBan,
}: UserDetailsDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!user) return null;

  const avatarPath = user.avatarFile?.path || user.masterProfile?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : user.avatarUrl;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
          User Details
        </Typography>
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
          {/* User Avatar and Basic Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Avatar
              src={avatarUrl}
              sx={{
                width: 80,
                height: 80,
                background: avatarUrl
                  ? 'transparent'
                  : (getRoleGradient(user.role, isDark) || getRoleColor(user.role, isDark)),
                fontSize: '2rem',
                fontWeight: 600,
                borderRadius: 2,
                border: avatarUrl ? '3px solid' : 'none',
                borderColor: avatarUrl ? 'divider' : 'transparent',
                boxShadow: user.role?.toUpperCase() === 'ADMIN'
                  ? '0 4px 12px rgba(220, 20, 60, 0.4)'
                  : '0 2px 8px rgba(0, 0, 0, 0.2)',
                '& img': {
                  objectFit: 'cover',
                },
              }}
            >
              {!avatarUrl &&
                (user.email?.[0]?.toUpperCase() || user.masterProfile?.firstName?.[0]?.toUpperCase() || 'U')}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                {user.masterProfile?.firstName && user.masterProfile?.lastName
                  ? `${user.masterProfile.firstName} ${user.masterProfile.lastName}`
                  : user.email || '—'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {user.email}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip
                  label={formatRole(user.role)}
                  size="small"
                  sx={{
                    background: getRoleGradient(user.role, isDark) || getRoleColor(user.role, isDark),
                    color: '#fff',
                    fontWeight: 600,
                    borderRadius: 2,
                    px: 1,
                    boxShadow: user.role?.toUpperCase() === 'ADMIN'
                      ? '0 2px 8px rgba(220, 20, 60, 0.4)'
                      : '0 2px 4px rgba(0, 0, 0, 0.2)',
                  }}
                />
                {user.isVerified && !user.isBanned && (
                  <Chip
                    icon={<CheckCircleIcon sx={{ fontSize: 16, color: '#fff' }} />}
                    label="Active"
                    size="small"
                    sx={{
                      bgcolor: isDark ? '#27AE60' : '#2ECC71',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 1,
                      boxShadow: '0 2px 6px rgba(39, 174, 96, 0.3)',
                    }}
                  />
                )}
                {!user.isVerified && user.isBanned && (
                  <Chip
                    icon={<BlockIcon sx={{ fontSize: 16, color: '#fff' }} />}
                    label="Blocked"
                    size="small"
                    sx={{
                      bgcolor: isDark ? '#DC143C' : '#E74C3C',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 1,
                      boxShadow: '0 2px 6px rgba(220, 20, 60, 0.4)',
                    }}
                  />
                )}
                {!user.isVerified && !user.isBanned && (
                  <Chip
                    icon={<PendingIcon sx={{ fontSize: 16, color: '#fff' }} />}
                    label="Pending"
                    size="small"
                    sx={{
                      bgcolor: isDark ? '#F39C12' : '#F1C40F',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 1,
                      boxShadow: '0 2px 6px rgba(243, 156, 18, 0.3)',
                    }}
                  />
                )}
              </Stack>
            </Box>
          </Box>

          {/* Master Info (if applicable) */}
          {user.role === 'MASTER' && user.masterProfile && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(123, 44, 191, 0.15) 0%, rgba(123, 44, 191, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(106, 76, 147, 0.1) 0%, rgba(106, 76, 147, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(123, 44, 191, 0.3)' : 'rgba(106, 76, 147, 0.2)',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                Master Profile
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Tariff
                  </Typography>
                  {(() => {
                    const tariff = user.masterProfile.tariffType ||
                      user.masterProfile.tariff ||
                      'BASIC';
                    const tariffUpper = String(tariff).toUpperCase();
                    return (
                      <Chip
                        label={tariffUpper}
                        size="small"
                        sx={{
                          bgcolor: tariffUpper === 'VIP'
                            ? '#DC143C'
                            : tariffUpper === 'PREMIUM'
                            ? '#F39C12'
                            : '#4A90E2',
                          color: '#fff',
                          fontWeight: 600,
                          boxShadow: tariffUpper === 'VIP'
                            ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                            : tariffUpper === 'PREMIUM'
                            ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                            : 'none',
                        }}
                      />
                    );
                  })()}
                </Grid>
                {user.masterProfile.category && (
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Category
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {user.masterProfile.category.name}
                    </Typography>
                  </Grid>
                )}
                {user.masterProfile.city && (
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      City
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {user.masterProfile.city.name}
                    </Typography>
                  </Grid>
                )}
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Views
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {user.masterProfile.views || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Rating
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {user.masterProfile.avgRating
                      ? `⭐ ${user.masterProfile.avgRating.toFixed(1)}`
                      : 'No reviews'}
                  </Typography>
                </Grid>
                {user.masterProfile.experienceYears !== undefined && (
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Experience
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {user.masterProfile.experienceYears} {user.masterProfile.experienceYears === 1 ? 'year' : 'years'}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}

          {/* Contact Information */}
          <Stack spacing={2}>
            <Box
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                <EmailIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Email
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                {user.email || '—'}
              </Typography>
            </Box>

            {user.phone && (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                  <PhoneIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    Phone
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                  {user.phone}
                </Typography>
              </Box>
            )}

            {user.createdAt && (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                  Account Created
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {new Date(user.createdAt).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Typography>
              </Box>
            )}

            {user.lastLoginAt && (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                  Last Login
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {new Date(user.lastLoginAt).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Typography>
              </Box>
            )}
          </Stack>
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
        <Button
          onClick={onVerify}
          sx={{
            bgcolor: isDark ? '#ff8a50' : '#4A90E2',
            color: '#fff',
            fontWeight: 600,
            borderRadius: 2,
            px: 2,
            '&:hover': {
              bgcolor: isDark ? '#ff9d6b' : '#357ABD',
            },
          }}
        >
          {user?.isVerified ? 'Unverify' : 'Verify'}
        </Button>
        {user?.isBanned ? (
          <Button
            onClick={onBan}
            sx={{
              bgcolor: isDark ? '#27AE60' : '#2ECC71',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              px: 2,
              '&:hover': {
                bgcolor: isDark ? '#229954' : '#27AE60',
              },
            }}
          >
            Unban
          </Button>
        ) : (
          <Button
            onClick={onBan}
            sx={{
              bgcolor: '#DC143C',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              px: 2,
              '&:hover': {
                bgcolor: '#B0122E',
              },
            }}
          >
            Ban
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
