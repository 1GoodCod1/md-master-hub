import { useNavigate, useSearchParams, Link as RouterLink } from 'react-router-dom';
import { Button, Stack, Typography, Box, Container, Card, CardContent } from '@mui/material';
import { Formik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { FormikTextField } from '@/components/ui/FormikTextField';
import { useResetPasswordMutation } from '@/features/auth/authApi';
import LockIcon from '@mui/icons-material/Lock';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const schema = yup.object({
    password: yup
      .string()
      .min(6, t('auth.login.minPassword'))
      .required(t('auth.login.passwordRequired')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], t('auth.resetPassword.passwordsMustMatch', { defaultValue: 'Passwords must match' }))
      .required(t('auth.resetPassword.confirmPasswordRequired', { defaultValue: 'Please confirm your password' })),
  });

  if (!token) {
    return (
      <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh', py: { xs: 4, md: 8 } }}>
        <Container maxWidth="sm">
          <Card
            sx={{
              borderRadius: 3,
              border: '1px solid #e8e8e8',
              bgcolor: '#fff',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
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
                  {t('auth.resetPassword.invalidToken', { defaultValue: 'Invalid or missing reset token. Please request a new password reset link.' })}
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
            </CardContent>
          </Card>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh', py: { xs: 4, md: 8 } }}>
      <Container maxWidth="sm">
        <Card
          sx={{
            borderRadius: 3,
            border: '1px solid #e8e8e8',
            bgcolor: '#fff',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            {/* Header */}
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
            <Formik
              initialValues={{ password: '', confirmPassword: '' }}
              validationSchema={schema}
              onSubmit={async (values) => {
                try {
                  await resetPassword({ token, password: values.password }).unwrap();
                  toast.success(t('auth.resetPassword.success', { defaultValue: 'Password has been reset successfully' }));
                  nav('/login');
                } catch (e: any) {
                  toast.error(e?.data?.message || e?.message || t('auth.resetPassword.error', { defaultValue: 'Failed to reset password' }));
                }
              }}
            >
              {({ handleSubmit }) => (
                <form onSubmit={handleSubmit}>
                  <Stack spacing={2.5}>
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
                      disabled={isLoading}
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
                      {isLoading ? '...' : t('auth.resetPassword.submit', { defaultValue: 'Reset Password' })}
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
                </form>
              )}
            </Formik>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
