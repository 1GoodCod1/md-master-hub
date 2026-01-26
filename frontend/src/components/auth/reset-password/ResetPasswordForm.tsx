import { Stack, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FormikTextField } from '@/components/ui/FormikTextField';

interface ResetPasswordFormProps {
  isSubmitting: boolean;
}

export default function ResetPasswordForm({ isSubmitting }: ResetPasswordFormProps) {
  const { t } = useTranslation();

  return (
    <Stack spacing={2.5} component="form" noValidate>
      <FormikTextField
        name="password"
        label={t('auth.register.password', { defaultValue: 'New Password' })}
        type="password"
        autoComplete="new-password"
        fullWidth
      />
      <FormikTextField
        name="confirmPassword"
        label={t('auth.resetPassword.confirmPassword', { defaultValue: 'Confirm Password' })}
        type="password"
        autoComplete="new-password"
        fullWidth
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isSubmitting}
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
          '&:disabled': {
            bgcolor: '#e0e0e0',
            color: '#999',
          },
        }}
      >
        {isSubmitting
          ? '...'
          : t('auth.resetPassword.submit', { defaultValue: 'Reset Password' })}
      </Button>
      <Box sx={{ textAlign: 'center', mt: 3, pt: 3, borderTop: '1px solid #e8e8e8' }}>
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
  );
}
