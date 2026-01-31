import { Box, Typography, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import LooksOneIcon from '@mui/icons-material/LooksOne';
import LooksTwoIcon from '@mui/icons-material/LooksTwo';
import Looks3Icon from '@mui/icons-material/Looks3';

export default function PremiumAfterVerificationBanner() {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        mb: 3,
        p: 2.5,
        borderRadius: 2,
        background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 50%, #8b5cf6 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(14, 165, 233, 0.4)',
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Sparkles size={24} />
          <Typography variant="h6" fontWeight="bold">
            {t('auth.premiumSteps.title')}
          </Typography>
        </Box>

        <Stack spacing={1.5} sx={{ mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <LooksOneIcon sx={{ mt: 0.25, fontSize: 20, opacity: 0.95 }} />
            <Typography variant="body2" sx={{ fontWeight: 500, opacity: 0.95 }}>
              {t('auth.premiumSteps.step1')}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <LooksTwoIcon sx={{ mt: 0.25, fontSize: 20, opacity: 0.95 }} />
            <Typography variant="body2" sx={{ fontWeight: 500, opacity: 0.95 }}>
              {t('auth.premiumSteps.step2')}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <Looks3Icon sx={{ mt: 0.25, fontSize: 20, opacity: 0.95 }} />
            <Typography variant="body2" sx={{ fontWeight: 500, opacity: 0.95 }}>
              {t('auth.premiumSteps.step3')}
            </Typography>
          </Box>
        </Stack>

        <Typography variant="caption" sx={{ opacity: 0.9, fontStyle: 'italic' }}>
          {t('auth.premiumSteps.note')}
        </Typography>
      </Box>
    </Box>
  );
}
