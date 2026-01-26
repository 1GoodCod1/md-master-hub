import { Stack, Button, Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { FormikTextField } from '@/components/ui/FormikTextField';

interface ForgotPasswordFormProps {
  isSubmitting: boolean;
}

export default function ForgotPasswordForm({ isSubmitting }: ForgotPasswordFormProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack spacing={2.5} component="form" noValidate>
      <FormikTextField
        name="email"
        label={t('auth.login.email')}
        autoComplete="email"
        type="email"
        fullWidth
      />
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
            ? '0 2px 8px rgba(255, 138, 80, 0.3)'
            : '0 2px 8px rgba(74, 144, 226, 0.3)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDark
              ? '0 4px 12px rgba(255, 138, 80, 0.4)'
              : '0 4px 12px rgba(74, 144, 226, 0.4)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        }}
      >
        {isSubmitting
          ? '...'
          : t('auth.forgotPassword.submit', { defaultValue: 'Send Reset Link' })}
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
          {t('auth.forgotPassword.rememberPassword', {
            defaultValue: 'Remember your password?',
          })}
        </Typography>
        <Button
          component={RouterLink}
          to="/login"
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
          {t('auth.login.title')}
        </Button>
      </Box>
    </Stack>
  );
}
