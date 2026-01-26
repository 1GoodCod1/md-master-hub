import { Box, Typography, Button, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';

export default function FavoritesEmptyState() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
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
  );
}
