import { useEffect, useState } from 'react';
import { Navigate, useNavigate, Link as RouterLink } from 'react-router-dom';
import { Button, MenuItem, Stack, Tabs, Tab, Box, Typography, Container, useTheme } from '@mui/material';
import { Formik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useAuthRegisterMutation, useAuthRegistrationOptionsQuery } from '@/features/auth/authApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import { FormikTextField } from '@/components/ui/FormikTextField';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import BusinessIcon from '@mui/icons-material/Business';

type RegisterRole = 'CLIENT' | 'MASTER';

export default function RegisterPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const nav = useNavigate();
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector((s) => s.auth.role);
  const restoring = useAppSelector((s) => s.auth.restoring);
  const [register, state] = useAuthRegisterMutation();
  const options = useAuthRegistrationOptionsQuery();
  const [selectedRole, setSelectedRole] = useState<RegisterRole>('CLIENT');
  const isDark = theme.palette.mode === 'dark';

  const regData = (options.data as any)?.data; 
  const citiesList = Array.isArray(regData?.cities) ? regData.cities : [];
  const categoriesList = Array.isArray(regData?.categories) ? regData.categories : [];

  const isClient = selectedRole === 'CLIENT';

  const schema = yup.object({
    email: yup.string().email(t('auth.login.invalidEmail')).required(t('auth.login.emailRequired')),
    phone: yup.string().required(t('auth.register.phoneRequired')),
    password: yup.string().min(6, t('auth.login.minPassword')).required(t('auth.login.passwordRequired')),
    role: yup.mixed<'CLIENT' | 'MASTER' | 'ADMIN'>().oneOf(['CLIENT', 'MASTER', 'ADMIN']).required(),
    firstName: yup.string().optional(),
    lastName: yup.string().optional(),
    ...(isClient ? {} : {
      city: yup.string().optional(),
      category: yup.string().optional(),
      description: yup.string().optional(),
    }),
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
              {t('auth.register.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {t('auth.register.restoring')}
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
    if (role === 'ADMIN') nav('/admin', { replace: true });
    if (role === 'MASTER') nav('/dashboard', { replace: true });
    if (role === 'CLIENT') nav('/client-dashboard', { replace: true });
  }, [role, nav]);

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
                <PersonAddIcon sx={{ 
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
                {t('auth.register.title')}
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                {t('auth.registerClient.subtitle', { defaultValue: 'Create a free account to contact masters and leave reviews' })}
              </Typography>
            </Box>

            {/* Role Tabs */}
            <Box
              sx={{
                mb: 4,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
              }}
            >
              <Tabs
                value={selectedRole === 'CLIENT' ? 0 : 1}
                onChange={(_, newValue) => setSelectedRole(newValue === 0 ? 'CLIENT' : 'MASTER')}
                aria-label="registration role tabs"
                sx={{
                  '& .MuiTabs-indicator': {
                    display: 'none',
                  },
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 500,
                    fontSize: '0.95rem',
                    minHeight: 56,
                    color: 'text.secondary',
                    transition: 'all 0.2s ease',
                    '&.Mui-selected': {
                      color: isDark ? '#ff8a50' : '#4A90E2',
                      bgcolor: 'background.paper',
                      fontWeight: 600,
                    },
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                    },
                  },
                }}
              >
                <Tab
                  icon={<PersonAddIcon sx={{ fontSize: 20, mb: 0.5 }} />}
                  iconPosition="start"
                  label={t('auth.registerClient.title', { defaultValue: 'Client' })}
                  value={0}
                  sx={{ flex: 1 }}
                />
                <Tab
                  icon={<BusinessIcon sx={{ fontSize: 20, mb: 0.5 }} />}
                  iconPosition="start"
                  label={t('auth.register.masterTitle', { defaultValue: 'Master' })}
                  value={1}
                  sx={{ flex: 1 }}
                />
              </Tabs>
            </Box>

            <Formik
              key={selectedRole} // Reset form when role changes
              initialValues={{
                email: '',
                phone: '',
                password: '',
                role: selectedRole,
                firstName: '',
                lastName: '',
                ...(isClient ? {} : {
                  city: '',
                  category: '',
                  description: '',
                }),
              }}
              validationSchema={schema}
              enableReinitialize
              onSubmit={async (values) => {
                try {
                  await register(values as any).unwrap();
                  toast.success(t('auth.register.accountCreated'));
                  if (selectedRole === 'CLIENT') {
                    nav('/client-dashboard');
                  } else {
                    nav('/dashboard');
                  }
                } catch (e: any) {
                  toast.error(e?.data?.message || e?.message || t('auth.register.registrationFailed'));
                }
              }}
            >
              {({ handleSubmit }) => {
                return (
                  <form onSubmit={handleSubmit}>
                    <Stack spacing={2.5}>
                      <FormikTextField
                        name="email"
                        label={t('auth.register.email')}
                        autoComplete="email"
                        fullWidth
                      />
                      <FormikTextField
                        name="phone"
                        label={t('auth.register.phone')}
                        autoComplete="tel"
                        fullWidth
                      />
                      <FormikTextField
                        name="password"
                        label={t('auth.register.password')}
                        type="password"
                        autoComplete="new-password"
                        fullWidth
                      />

                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <FormikTextField
                          name="firstName"
                          label={t('auth.register.firstName')}
                          fullWidth
                        />
                        <FormikTextField
                          name="lastName"
                          label={t('auth.register.lastName')}
                          fullWidth
                        />
                      </Stack>

                      {/* Master-specific fields */}
                      {!isClient && (
                        <>
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <FormikTextField
                              name="city"
                              label={t('auth.register.city')}
                              select
                              disabled={options.isLoading || !citiesList.length}
                              fullWidth
                            >
                              <MenuItem value="">—</MenuItem>
                              {citiesList.map((c: any) => (
                                <MenuItem key={c.id ?? c.slug ?? c.name} value={String(c.id ?? c.slug ?? c.name)}>
                                  {c.name ?? c.slug ?? c.id}
                                </MenuItem>
                              ))}
                            </FormikTextField>

                            <FormikTextField
                              name="category"
                              label={t('auth.register.category')}
                              select
                              disabled={options.isLoading || !categoriesList.length}
                              fullWidth
                            >
                              <MenuItem value="">—</MenuItem>
                              {categoriesList.map((c: any) => (
                                <MenuItem key={c.id ?? c.slug ?? c.name} value={String(c.id ?? c.slug ?? c.name)}>
                                  {c.name ?? c.slug ?? c.id}
                                </MenuItem>
                              ))}
                            </FormikTextField>
                          </Stack>

                          <FormikTextField
                            name="description"
                            label={t('auth.register.description')}
                            multiline
                            minRows={3}
                            fullWidth
                          />
                        </>
                      )}

                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        fullWidth
                        disabled={state.isLoading}
                        sx={{
                          py: 1.5,
                          borderRadius: 2,
                          textTransform: 'none',
                          fontSize: '1rem',
                          fontWeight: 600,
                          mt: 1,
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
                        {state.isLoading ? t('common.loading') : t('auth.register.title')}
                      </Button>
                      <Box sx={{ textAlign: 'center', mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                          {t('auth.register.haveAccount', { defaultValue: 'Already have an account?' })}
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
                );
              }}
            </Formik>
        </Box>
      </Container>
    </Box>
  );
}
