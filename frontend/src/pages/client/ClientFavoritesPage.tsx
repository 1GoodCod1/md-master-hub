import { Container, Grid, Typography, Button, Stack, Card, CardMedia, CardContent, useTheme, Box, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { useFavoritesQuery, useFavoritesRemoveMutation } from '@/features/favorites/favoritesApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import StarIcon from '@mui/icons-material/Star';
import { mediaUrl } from '@/utils/media';
import toast from 'react-hot-toast';

export default function ClientFavoritesPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const favorites = useFavoritesQuery();
  const [removeFavorite] = useFavoritesRemoveMutation();

  const favoritesList = favorites.data?.data ?? favorites.data ?? [];

  const handleRemove = async (masterId: string) => {
    try {
      await removeFavorite({ masterId }).unwrap();
      toast.success(t('favorites.removed'));
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || t('favorites.removeFailed'));
    }
  };

  if (favorites.isLoading) return <CardsSkeleton count={5} />;
  if (favorites.isError) return <ErrorState error={favorites.error as any} onRetry={favorites.refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.favorites')}
        subtitle={t('clientDashboard.favoritesSubtitle')}
      />

      {favoritesList.length === 0 ? (
        <Box
          sx={{
            p: 8,
            borderRadius: 3,
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 100,
              height: 100,
              borderRadius: '50%',
              bgcolor: 'rgba(220, 20, 60, 0.1)',
              mb: 3,
              boxShadow: '0 4px 12px rgba(220, 20, 60, 0.15)',
            }}
          >
            <FavoriteIcon sx={{ fontSize: 48, color: '#DC143C', opacity: 0.6 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            {t('favorites.noFavorites', { defaultValue: 'No favorites yet' })}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
            {t('favorites.noFavoritesDescription', { defaultValue: 'Start adding masters to your favorites list to see them here' })}
          </Typography>
          <Button
            component={RouterLink}
            to="/masters"
            variant="contained"
            sx={{
              mt: 3,
              fontWeight: 600,
              borderRadius: 2,
              px: 4,
              py: 1.5,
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
            {t('clientDashboard.browseMasters', { defaultValue: 'Browse Masters' })}
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {favoritesList.map((fav: any) => {
            const master = fav.master;
            const avatarUrl = master?.avatarFile ? mediaUrl(master.avatarFile.path) : null;
            const fullName = [master?.firstName, master?.lastName].filter(Boolean).join(' ').trim();

            return (
              <Grid item xs={12} sm={6} md={4} key={fav.id}>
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
                            onClick={() => handleRemove(master.id)}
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
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}
