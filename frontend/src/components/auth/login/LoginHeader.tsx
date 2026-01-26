import { Box, Typography } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

export default function LoginHeader() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ textAlign: 'center', mb: 4 }}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: isDark ? 'rgba(158, 158, 158, 0.15)' : 'rgba(74, 144, 226, 0.1)',
          mb: 2,
          boxShadow: isDark
            ? '0 4px 12px rgba(158, 158, 158, 0.2)'
            : '0 4px 12px rgba(74, 144, 226, 0.15)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'scale(1.05)',
            boxShadow: isDark
              ? '0 6px 16px rgba(158, 158, 158, 0.3)'
              : '0 6px 16px rgba(74, 144, 226, 0.25)',
          },
        }}
      >
        <LoginIcon
          sx={{
            fontSize: 32,
            color: isDark ? '#ff8a50' : '#4A90E2',
            transition: 'all 0.3s ease',
          }}
        />
      </Box>
      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontWeight: 600,
          color: 'text.primary',
          mb: 1,
          fontSize: { xs: '1.75rem', md: '2rem' },
        }}
      >
        {t('auth.login.title')}
      </Typography>
      <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400 }}>
        {t('auth.login.subtitle')}
      </Typography>
    </Box>
  );
}
