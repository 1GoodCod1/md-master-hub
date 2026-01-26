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
  IconButton,
  Grid,
  Rating,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import MessageIcon from '@mui/icons-material/Message';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import StarIcon from '@mui/icons-material/Star';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { StatusChip } from '@/components/ui/StatusChip';
import { mediaUrl } from '@/utils/media';
import { SlideTransition } from '@/components/admin/users/SlideTransition';

interface ReviewDetailsDialogProps {
  open: boolean;
  review: any;
  onClose: () => void;
  onToggleVisibility: () => void;
}

export default function ReviewDetailsDialog({
  open,
  review,
  onClose,
  onToggleVisibility,
}: ReviewDetailsDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!review) return null;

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
          Review Details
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
          {/* Review Status and Rating */}
          <Stack direction="row" alignItems="center" justifyContent="center" spacing={2}>
            <StatusChip kind="review" value={String(review.status ?? '')} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Rating value={review.rating || 0} readOnly size="large" />
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {review.rating?.toFixed(1) || '0.0'}
              </Typography>
            </Box>
          </Stack>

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
                  {review.clientName || '—'}
                </Typography>
              </Grid>
              {review.clientPhone && (
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                    <Typography variant="caption" color="text.secondary">
                      Phone
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, ml: 4.5 }}>
                    {review.clientPhone}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Box>

          {/* Master Information */}
          {review.master && (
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
                  const avatarPath = review.master.avatarFile?.path;
                  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : review.master.avatarUrl;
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
                      {!avatarUrl && (review.master.firstName?.[0]?.toUpperCase() || 'M')}
                    </Avatar>
                  );
                })()}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    {`${review.master.firstName || ''} ${review.master.lastName || ''}`.trim() || '—'}
                  </Typography>
                  {review.master.category && (
                    <Typography variant="caption" color="text.secondary">
                      {review.master.category.name}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {/* Comment */}
          {review.comment && (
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
                  Comment
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {review.comment}
              </Typography>
            </Box>
          )}

          {/* Attached files */}
          {review.reviewFiles && review.reviewFiles.length > 0 && (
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
                <AttachFileIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Attached files
                </Typography>
              </Stack>
              <Grid container spacing={1.5}>
                {review.reviewFiles.map((rf: any) => {
                  const f = rf?.file;
                  if (!f?.path) return null;
                  const url = mediaUrl(f.path);
                  const isImage = String(f.mimetype || '').startsWith('image/');
                  return (
                    <Grid item xs={6} sm={4} md={3} key={rf.id || f.id}>
                      <Box
                        component="a"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          display: 'block',
                          borderRadius: 1.5,
                          overflow: 'hidden',
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.04)',
                          textDecoration: 'none',
                          color: 'text.primary',
                          '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255,138,80,0.08)' : 'rgba(74,144,226,0.08)',
                          },
                        }}
                      >
                        {isImage ? (
                          <Box
                            component="img"
                            src={url}
                            alt={f.filename || 'image'}
                            sx={{
                              width: '100%',
                              height: 100,
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                        ) : (
                          <Stack alignItems="center" justifyContent="center" sx={{ py: 2, px: 1 }}>
                            <AttachFileIcon sx={{ fontSize: 32, color: 'text.secondary', mb: 0.5 }} />
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 500,
                                textAlign: 'center',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: '100%',
                              }}
                            >
                              {f.filename || 'File'}
                            </Typography>
                          </Stack>
                        )}
                        {isImage && (f.filename || '') && (
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              px: 1,
                              py: 0.5,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {f.filename}
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}

          {/* Review Criteria */}
          {review.reviewCriteria && review.reviewCriteria.length > 0 && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(255, 184, 0, 0.08)' : 'rgba(255, 184, 0, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 184, 0, 0.2)',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                Rating Criteria
              </Typography>
              <Grid container spacing={2}>
                {review.reviewCriteria.map((crit: any) => (
                  <Grid item xs={12} sm={6} key={crit.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">
                        {crit.criteria}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <StarIcon sx={{ fontSize: 16, color: '#FFB800' }} />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {crit.rating}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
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
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleString('ru-RU', {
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
            {review.updatedAt && (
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
                    {new Date(review.updatedAt).toLocaleString('ru-RU', {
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
        <Button
          variant="contained"
          onClick={onToggleVisibility}
          sx={{
            bgcolor: review?.status === 'VISIBLE' ? '#9E9E9E' : '#27AE60',
            color: '#fff',
            fontWeight: 600,
            borderRadius: 2,
            px: 2,
            '&:hover': {
              bgcolor: review?.status === 'VISIBLE' ? '#757575' : '#229954',
            },
          }}
        >
          {review?.status === 'VISIBLE' ? (
            <>
              <VisibilityOffIcon sx={{ fontSize: 18, mr: 1 }} />
              Hide Review
            </>
          ) : (
            <>
              <VisibilityIcon sx={{ fontSize: 18, mr: 1 }} />
              Show Review
            </>
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
