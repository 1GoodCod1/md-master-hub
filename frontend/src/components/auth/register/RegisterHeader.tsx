import { Box, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

export default function RegisterHeader() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ textAlign: 'center', mb: 5 }}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 80,
          height: 80,
          borderRadius: '50%',
          bgcolor: isDark ? 'rgba(255, 138, 80, 0.18)' : 'rgba(74, 144, 226, 0.12)',
          mb: 2.5,
          boxShadow: isDark ? '0 6px 16px rgba(255,138,80,0.25)' : '0 6px 16px rgba(74,144,226,0.2)',
          transition: 'all 0.3s ease',
          '&:hover': { transform: 'scale(1.08)' },
        }}
      >
        <PersonAddIcon sx={{ fontSize: 40, color: isDark ? '#ff8a50' : '#4A90E2' }} />
      </Box>

      <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
        {t('Registration')}
      </Typography>

      <Typography variant="body1" color="text.secondary" maxWidth={480} mx="auto">
        {t('subtitle', {
          defaultValue: 'Создайте бесплатный аккаунт, чтобы связываться с мастерами и оставлять отзывы',
        })}
      </Typography>
    </Box>
  );
}