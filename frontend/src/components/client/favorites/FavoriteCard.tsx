import { Card, CardMedia, CardContent, Stack, Box, Typography, Button, Chip, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import StarIcon from '@mui/icons-material/Star';
import { mediaUrl } from '@/utils/media';

interface FavoriteCardProps {
  favorite: any;
  onRemove: (masterId: string) => void;
}

export default function FavoriteCard({ favorite, onRemove }: FavoriteCardProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const master = favorite.master;
  const avatarUrl = master?.avatarFile ? mediaUrl(master.avatarFile.path) : null;
  const fullName = [master?.firstName, master?.lastName].filter(Boolean).join(' ').trim();

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: isDark 
            ? '0 12px 32px rgba(220, 20, 60, 0.25)' 
            : '0 12px 32px rgba(220, 20, 60, 0.15)',
          borderColor: '#DC143C',
        },
      }}
    >
      {avatarUrl ? (
        <CardMedia
          component="img"
          height={200}
          image={avatarUrl}
          alt={fullName || 'Master'}
          sx={{ 
            objectFit: 'cover',
            bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
          }}
        />
      ) : (
        <Box
          sx={{
            height: 200,
            bgcolor: isDark ? 'rgba(255, 138, 80, 0.1)' : 'rgba(74, 144, 226, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FavoriteIcon sx={{ fontSize: 64, color: '#DC143C', opacity: 0.3 }} />
        </Box>
      )}
      <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Stack spacing={2} sx={{ flex: 1 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, color: 'text.primary' }}>
              {fullName || master?.displayName || 'Master'}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
              {master?.category && (
                <Chip
                  icon={<CategoryIcon sx={{ fontSize: 18 }} />}
                  label={master.category.name}
                  size="small"
                  sx={{
                    height: 28,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                    color: isDark ? '#ff8a50' : '#4A90E2',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.3)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                />
              )}
              {master?.city && (
                <Chip
                  icon={<LocationOnIcon sx={{ fontSize: 18 }} />}
                  label={master.city.name}
                  size="small"
                  sx={{
                    height: 28,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                    color: 'text.secondary',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                />
              )}
              {typeof master?.rating === 'number' && (
                <Chip
                  icon={<StarIcon sx={{ fontSize: 18, color: isDark ? '#ffb74d' : '#FFA726' }} />}
                  label={master.rating.toFixed(1)}
                  size="small"
                  sx={{
                    height: 28,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    bgcolor: isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 167, 38, 0.1)',
                    color: isDark ? '#ffb74d' : '#FFA726',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 183, 77, 0.3)' : 'rgba(255, 167, 38, 0.2)',
                  }}
                />
              )}
            </Stack>
          </Box>
          <Box sx={{ mt: 'auto' }}>
            <Stack direction="row" spacing={1.5}>
              <Button
                component={RouterLink}
                to={`/masters/${master?.slug || master?.id}`}
                variant="contained"
                size="medium"
                fullWidth
                sx={{
                  fontWeight: 600,
                  borderRadius: 2,
                  textTransform: 'none',
                  boxShadow: isDark 
                    ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                    : '0 2px 8px rgba(74, 144, 226, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: isDark 
                      ? '0 4px 12px rgba(255, 138, 80, 0.4)' 
                      : '0 4px 12px rgba(74, 144, 226, 0.4)',
                  },
                }}
              >
                {t('common.view', { defaultValue: 'View' })}
              </Button>
              <Button
                variant="outlined"
                color="error"
                size="medium"
                onClick={() => onRemove(master.id)}
                sx={{
                  minWidth: 48,
                  borderRadius: 2,
                  borderColor: 'error.main',
                  color: 'error.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: 'error.dark',
                    bgcolor: 'error.main',
                    color: '#fff',
                    transform: 'scale(1.05)',
                  },
                }}
              >
                <DeleteIcon />
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
