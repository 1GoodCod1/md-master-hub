import { useEffect } from 'react';
import { useNavigate, Navigate, Link as RouterLink } from 'react-router-dom';
import { Button, Stack, Typography, Box, Container, useTheme } from '@mui/material';
import { Formik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useAuthLoginMutation } from '@/features/auth/authApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import { FormikTextField } from '@/components/ui/FormikTextField';
import LoginIcon from '@mui/icons-material/Login';

export default function LoginPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const nav = useNavigate();
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector((s) => s.auth.role);
  const restoring = useAppSelector((s) => s.auth.restoring);
  const [login, loginState] = useAuthLoginMutation();
  const isDark = theme.palette.mode === 'dark';

  const schema = yup.object({
    email: yup.string().email(t('auth.login.invalidEmail')).required(t('auth.login.emailRequired')),
    password: yup.string().min(6, t('auth.login.minPassword')).required(t('auth.login.passwordRequired')),
  });

  if (isAuthed) {
    if (role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (role === 'MASTER') return <Navigate to="/dashboard" replace />;
    if (role === 'CLIENT') return <Navigate to="/client-dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  if (restoring) {
    return (
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 4, md: 8 } }}>
        <Container maxWidth="sm">
          <Box sx={{ 
            borderRadius: 3, 
            border: '1px solid', 
            borderColor: 'divider', 
            bgcolor: 'background.paper',
            p: 4,
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
              {t('auth.login.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {t('auth.login.restoring')}
            </Typography>
            <Button disabled variant="contained" fullWidth size="large">
              ...
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  useEffect(() => {
    if (isAuthed && role) {
      if (role === 'ADMIN') nav('/admin', { replace: true });
      else if (role === 'MASTER') nav('/dashboard', { replace: true });
      else if (role === 'CLIENT') nav('/client-dashboard', { replace: true });
    }
  }, [isAuthed, role, nav]);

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
                <LoginIcon sx={{ 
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
                {t('auth.login.title')}
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                {t('auth.login.subtitle')}
              </Typography>
            </Box>

            <Formik
              initialValues={{ email: '', password: '' }}
              validationSchema={schema}
              onSubmit={async (values) => {
                try {
                  await login(values).unwrap();
                  toast.success(t('auth.login.loggedIn'));
                } catch (e: any) {
                  toast.error(e?.data?.message || e?.message || t('auth.login.loginFailed'));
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
                      disabled={loginState.isLoading}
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
                      {loginState.isLoading ? '...' : t('auth.login.title')}
                    </Button>
                    <Box sx={{ textAlign: 'center', mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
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
                </form>
              )}
            </Formik>
        </Box>
      </Container>
    </Box>
  );
}
