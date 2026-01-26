import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  TextField,
  IconButton,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import StarIcon from '@mui/icons-material/Star';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';

interface ReviewModalProps {
  isOpen: boolean;
  masterName: string;
  rating: number;
  comment: string;
  photos: File[];
  isLoading: boolean;
  onClose: () => void;
  onRatingChange: (rating: number) => void;
  onCommentChange: (comment: string) => void;
  onPhotosChange: (photos: File[]) => void;
  onSubmit: () => void;
}

export default function ReviewModal({
  isOpen,
  masterName,
  rating,
  comment,
  photos,
  isLoading,
  onClose,
  onRatingChange,
  onCommentChange,
  onPhotosChange,
  onSubmit,
}: ReviewModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    const left = 5 - photos.length;
    if (left <= 0) return;
    onPhotosChange([...photos, ...list.slice(0, left)]);
    e.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 0 }}>
        {t('reviews.leaveReview', { defaultValue: 'Leave review' })} — {masterName}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
              {t('reviews.rating', { defaultValue: 'Rating' })}
            </Typography>
            <Stack direction="row" spacing={0.5}>
              {[1, 2, 3, 4, 5].map((v) => (
                <IconButton
                  key={v}
                  size="small"
                  onClick={() => onRatingChange(v)}
                  sx={{ p: 0.25 }}
                >
                  <StarIcon
                    sx={{
                      fontSize: 32,
                      color: v <= rating ? '#FFB800' : (isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)'),
                    }}
                  />
                </IconButton>
              ))}
            </Stack>
          </Box>
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={3}
            placeholder={t('reviews.commentPlaceholder', { defaultValue: 'Your review (optional)' })}
            value={comment}
            onChange={(e) => onCommentChange(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' },
                '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' },
              },
            }}
          />
          <Box>
            <Button
              variant="outlined"
              size="small"
              component="label"
              startIcon={<AttachFileIcon />}
              disabled={photos.length >= 5}
              sx={{
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: isDark ? '#ff8a50' : '#4A90E2', bgcolor: isDark ? 'rgba(255,138,80,0.05)' : 'rgba(74,144,226,0.05)' },
              }}
            >
              {t('reviews.addPhotos', { defaultValue: 'Add photos' })} ({photos.length}/5)
              <input
                hidden
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
              />
            </Button>
            {photos.length > 0 && (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {photos.map((f, i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 1,
                      overflow: 'hidden',
                      position: 'relative',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      component="img"
                      src={URL.createObjectURL(f)}
                      alt=""
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleRemovePhoto(i)}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bgcolor: 'rgba(0,0,0,0.5)',
                        color: '#fff',
                        width: 24,
                        height: 24,
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, pt: 0 }}>
        <Button onClick={onClose} color="inherit">
          {t('common.cancel', { defaultValue: 'Cancel' })}
        </Button>
        <Button
          variant="contained"
          onClick={onSubmit}
          disabled={isLoading}
          sx={{
            bgcolor: isDark ? '#ff8a50' : '#4A90E2',
            fontWeight: 600,
            '&:hover': { bgcolor: isDark ? '#ff9d6b' : '#357ABD' },
          }}
        >
          {isLoading ? t('common.loading') : t('reviews.submit', { defaultValue: 'Submit' })}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
