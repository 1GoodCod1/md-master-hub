import { Button, Stack, Typography, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LockIcon from '@mui/icons-material/Lock';

export default function InvalidTokenView() {
  const { t } = useTranslation();

  return (
    <>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: '#fff4e6',
            mb: 2,
          }}
        >
          <LockIcon sx={{ fontSize: 28, color: '#ff9800' }} />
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
        <Typography variant="body1" sx={{ color: '#666', fontWeight: 400, mb: 4 }}>
          {t('auth.resetPassword.invalidToken', {
            defaultValue:
              'Invalid or missing reset token. Please request a new password reset link.',
          })}
        </Typography>
      </Box>
      <Stack spacing={2}>
        <Button
          component={RouterLink}
          to="/forgot-password"
          variant="contained"
          size="large"
          fullWidth
          sx={{
            bgcolor: '#4A90E2',
            color: '#fff',
            py: 1.5,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1rem',
            fontWeight: 500,
            boxShadow: 'none',
            '&:hover': {
              bgcolor: '#357ABD',
              boxShadow: '0 2px 8px rgba(74, 144, 226, 0.3)',
            },
          }}
        >
          {t('auth.forgotPassword.title', { defaultValue: 'Forgot Password' })}
        </Button>
        <Box sx={{ textAlign: 'center' }}>
          <Button
            component={RouterLink}
            to="/login"
            size="small"
            sx={{
              textTransform: 'none',
              color: '#4A90E2',
              fontWeight: 500,
              '&:hover': {
                textDecoration: 'underline',
                bgcolor: 'transparent',
              },
            }}
          >
            {t('auth.login.title')}
          </Button>
        </Box>
      </Stack>
    </>
  );
}
