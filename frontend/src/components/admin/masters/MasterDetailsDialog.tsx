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
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CategoryIcon from '@mui/icons-material/Category';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import { SlideTransition } from '@/components/admin/users/SlideTransition';
import { mediaUrl } from '@/utils/media';

interface MasterDetailsDialogProps {
  open: boolean;
  master: any;
  isLoading: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export default function MasterDetailsDialog({
  open,
  master,
  isLoading,
  onClose,
  onUpdate,
}: MasterDetailsDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!master) return null;

  const avatarPath = master.avatarFile?.path || master.user?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : master.avatarUrl;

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
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Master Details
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
          {/* Master Avatar and Basic Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Avatar
              src={avatarUrl}
              sx={{
                width: 80,
                height: 80,
                background: avatarUrl 
                  ? 'transparent' 
                  : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                fontSize: '2rem',
                fontWeight: 600,
                borderRadius: 2,
                border: avatarUrl ? '3px solid' : 'none',
                borderColor: avatarUrl ? 'divider' : 'transparent',
                boxShadow: '0 4px 12px rgba(123, 44, 191, 0.3)',
                '& img': {
                  objectFit: 'cover',
                },
              }}
            >
              {!avatarUrl && (master.firstName?.[0]?.toUpperCase() || 'M')}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                {`${master.firstName || ''} ${master.lastName || ''}`.trim() || master.fullName || '—'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {master.user?.email || master.email || '—'}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                {(() => {
                  const tariff = master?.tariffType || 
                                 master?.tariff || 
                                 master?.plan || 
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
                          : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
                        color: tariffUpper === 'BASIC' ? 'text.secondary' : '#fff',
                        fontWeight: 600,
                        borderRadius: 2,
                        boxShadow: tariffUpper === 'VIP' 
                          ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                          : tariffUpper === 'PREMIUM'
                          ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                          : 'none',
                      }}
                    />
                  );
                })()}
                {(master.user?.isVerified || master.isVerified) && (
                  <Chip
                    icon={<CheckCircleIcon sx={{ fontSize: 16, color: '#fff' }} />}
                    label="Verified"
                    size="small"
                    sx={{
                      bgcolor: isDark ? '#27AE60' : '#2ECC71',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: 2,
                      boxShadow: '0 2px 6px rgba(39, 174, 96, 0.3)',
                    }}
                  />
                )}
                {master.isFeatured && (
                  <Chip
                    icon={<StarIcon sx={{ fontSize: 16, color: '#fff' }} />}
                    label="Featured"
                    size="small"
                    sx={{
                      bgcolor: '#DC143C',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: 2,
                      boxShadow: '0 2px 6px rgba(220, 20, 60, 0.3)',
                    }}
                  />
                )}
              </Stack>
            </Box>
          </Box>

          {/* Profile Information */}
          <Grid container spacing={2}>
            {master.category && (
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <CategoryIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Category
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                    {master.category.name}
                  </Typography>
                </Box>
              </Grid>
            )}

            {master.city && (
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(156, 39, 176, 0.08)' : 'rgba(156, 39, 176, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 20, color: isDark ? '#BA68C8' : '#9C27B0' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      City
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                    {master.city.name}
                  </Typography>
                </Box>
              </Grid>
            )}

            {master.phone && (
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
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <PhoneIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Phone
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                    {master.phone}
                  </Typography>
                </Box>
              </Grid>
            )}

            {(master.user?.email || master.email) && (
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
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <EmailIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Email
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                    {master.user?.email || master.email}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>

          {/* Statistics */}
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
              Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Rating
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {master.avgRating || master.rating 
                    ? `⭐ ${(master.avgRating || master.rating).toFixed(1)}` 
                    : 'No reviews'}
                </Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Reviews
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {master.reviewCount || 0}
                </Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Views
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {(master.views || 0).toLocaleString()}
                </Typography>
              </Grid>
              {master.experienceYears !== undefined && (
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Experience
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {master.experienceYears} {master.experienceYears === 1 ? 'year' : 'years'}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Box>

          {/* Description */}
          {master.description && (
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                Description
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                {master.description}
              </Typography>
            </Box>
          )}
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
          variant="contained"
          disabled={isLoading}
          onClick={onUpdate}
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
          {isLoading ? 'Updating...' : 'Update Master'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
