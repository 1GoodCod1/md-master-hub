import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Button, Stack, Typography, Box, Container, useTheme } from '@mui/material';
import { Formik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { FormikTextField } from '@/components/ui/FormikTextField';
import { useForgotPasswordMutation } from '@/features/auth/authApi';
import LockResetIcon from '@mui/icons-material/LockReset';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const nav = useNavigate();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const isDark = theme.palette.mode === 'dark';

  const schema = yup.object({
    email: yup.string().email(t('auth.login.invalidEmail')).required(t('auth.login.emailRequired')),
  });

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 4, md: 8 } }}>
      <Container maxWidth="sm">
        <Box
          sx={{
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
            p: { xs: 3, md: 5 },
          }}
        >
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                  mb: 2,
                  boxShadow: isDark 
                    ? '0 4px 12px rgba(255, 138, 80, 0.2)' 
                    : '0 4px 12px rgba(74, 144, 226, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: isDark 
                      ? '0 6px 16px rgba(255, 138, 80, 0.3)' 
                      : '0 6px 16px rgba(74, 144, 226, 0.25)',
                  },
                }}
              >
                <LockResetIcon sx={{ 
                  fontSize: 32, 
                  color: isDark ? '#ff8a50' : '#4A90E2',
                  transition: 'all 0.3s ease',
                }} />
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
                {t('auth.forgotPassword.title', { defaultValue: 'Forgot Password' })}
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                {t('auth.forgotPassword.subtitle', { defaultValue: 'Enter your email address and we will send you a link to reset your password.' })}
              </Typography>
            </Box>
            <Formik
              initialValues={{ email: '' }}
              validationSchema={schema}
              onSubmit={async (values) => {
                try {
                  await forgotPassword(values).unwrap();
                  toast.success(t('auth.forgotPassword.success', { defaultValue: 'Password reset link has been sent to your email' }));
                  nav('/login');
                } catch (e: any) {
                  toast.error(e?.data?.message || e?.message || t('auth.forgotPassword.error', { defaultValue: 'Failed to send reset link' }));
                }
              }}
            >
              {({ handleSubmit }) => (
                <form onSubmit={handleSubmit}>
                  <Stack spacing={2.5}>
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
                      disabled={isLoading}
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
                      {isLoading ? '...' : t('auth.forgotPassword.submit', { defaultValue: 'Send Reset Link' })}
                    </Button>
                    <Box sx={{ textAlign: 'center', mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                        {t('auth.forgotPassword.rememberPassword', { defaultValue: 'Remember your password?' })}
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
                </form>
              )}
            </Formik>
        </Box>
      </Container>
    </Box>
  );
}
