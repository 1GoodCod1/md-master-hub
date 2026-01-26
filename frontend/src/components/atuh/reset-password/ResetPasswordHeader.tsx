import { Box, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import { useTranslation } from 'react-i18next';

export default function ResetPasswordHeader() {
  const { t } = useTranslation();

  return (
    <Box sx={{ textAlign: 'center', mb: 4 }}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 56,
          height: 56,
          borderRadius: '50%',
          bgcolor: '#f5f8fc',
          mb: 2,
        }}
      >
        <LockIcon sx={{ fontSize: 28, color: '#4A90E2' }} />
      </Box>
      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontWeight: 600,
          color: '#1a1a1a',
          mb: 1,
          fontSize: { xs: '1.75rem', md: '2rem' },
        }}
      >
        {t('auth.resetPassword.title', { defaultValue: 'Reset Password' })}
      </Typography>
      <Typography variant="body1" sx={{ color: '#666', fontWeight: 400 }}>
        {t('auth.resetPassword.subtitle', { defaultValue: 'Enter your new password below.' })}
      </Typography>
    </Box>
  );
}
