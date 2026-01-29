import { Box, Typography, Chip } from '@mui/material';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface EarlyBirdBannerProps {
  remainingSlots: number;
}

export default function EarlyBirdBanner({ remainingSlots }: EarlyBirdBannerProps) {
  const { t } = useTranslation();
  if (remainingSlots <= 0) return null;

  return (
    <Box
      sx={{
        mb: 3,
        p: 2.5,
        borderRadius: 2,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 100,
          height: 100,
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -30,
          left: -30,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.05)',
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Sparkles size={24} />
          <Typography variant="h6" fontWeight="bold">
            {t('auth.earlyBird.title')}
          </Typography>
        </Box>

        <Typography variant="body1" sx={{ mb: 1.5, fontWeight: 500 }}>
          {t('auth.earlyBird.description')}
          <strong>{t('auth.earlyBird.descriptionBold')}</strong>
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ opacity: 0.95 }}>
            {t('auth.earlyBird.remainingSlots')}
          </Typography>
          <Chip
            label={remainingSlots}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.25)',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '0.875rem',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
