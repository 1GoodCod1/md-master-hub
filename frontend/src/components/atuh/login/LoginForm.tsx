import { Stack, Button, Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FormikTextField } from '@/components/ui/FormikTextField';

interface LoginFormProps {
  isSubmitting: boolean;
}

export default function LoginForm({ isSubmitting }: LoginFormProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack spacing={2.5} component="form" noValidate>
      <FormikTextField
        name="email"
        label={t('auth.login.email')}
        autoComplete="email"
        fullWidth
      />
      <FormikTextField
        name="password"
        label={t('auth.login.password')}
        type="password"
        autoComplete="current-password"
        fullWidth
      />
      <Box sx={{ textAlign: 'right', mb: 1 }}>
        <Button
          component={RouterLink}
          to="/forgot-password"
          size="small"
          sx={{
            textTransform: 'none',
            color: isDark ? '#ff8a50' : '#4A90E2',
            fontWeight: 600,
            px: 1.5,
            py: 0.5,
            borderRadius: 1.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.1)' : 'rgba(74, 144, 226, 0.08)',
              transform: 'translateY(-1px)',
              boxShadow: isDark
                ? '0 2px 4px rgba(255, 138, 80, 0.2)'
                : '0 2px 4px rgba(74, 144, 226, 0.2)',
            },
          }}
        >
          {t('auth.login.forgotPassword', { defaultValue: 'Forgot password?' })}
        </Button>
      </Box>
      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isSubmitting}
        sx={{
          py: 1.5,
          borderRadius: 2,
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          boxShadow: isDark
            ? '0 2px 8px rgba(158, 158, 158, 0.3)'
            : '0 2px 8px rgba(74, 144, 226, 0.3)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDark
              ? '0 4px 12px rgba(158, 158, 158, 0.4)'
              : '0 4px 12px rgba(74, 144, 226, 0.4)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        }}
      >
        {isSubmitting ? '...' : t('auth.login.title')}
      </Button>
      <Box
        sx={{
          textAlign: 'center',
          mt: 3,
          pt: 3,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          {t('auth.login.noAccount', { defaultValue: "Don't have an account?" })}
        </Typography>
        <Button
          component={RouterLink}
          to="/register"
          variant="contained"
          size="medium"
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            py: 1,
            borderRadius: 2,
            bgcolor: isDark ? '#ff8a50' : undefined,
            color: isDark ? '#1a1a1a' : undefined,
            boxShadow: isDark
              ? '0 2px 8px rgba(255, 138, 80, 0.3)'
              : '0 2px 8px rgba(74, 144, 226, 0.3)',
            transition: 'all 0.3s ease',
            '&:hover': {
              bgcolor: isDark ? '#ff9d6b' : undefined,
              transform: 'translateY(-2px)',
              boxShadow: isDark
                ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                : '0 4px 12px rgba(74, 144, 226, 0.4)',
            },
          }}
        >
          {t('nav.register')}
        </Button>
      </Box>
    </Stack>
  );
}
