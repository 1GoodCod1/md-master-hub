import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';

import { Formik } from 'formik';
import RegisterHeader from '../../components/auth/register/RegisterHeader';
import RoleTabs from '../../components/auth/register/RoleTabs';
import RegisterForm from '../../components/auth/register/RegisterForm';
import EarlyBirdBanner from '../../components/auth/register/EarlyBirdBanner';
import { useRegistrationForm, type RegisterRole, type RegisterFormValues } from '../../hooks/auth/register/useRegistrationForm';
import { useEarlyBirdStatus } from '../../hooks/auth/useEarlyBirdStatus';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();

  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector((s) => s.auth.role);
  const restoring = useAppSelector((s) => s.auth.restoring);

  const [selectedRole, setSelectedRole] = useState<RegisterRole>('CLIENT');

  const form = useRegistrationForm(selectedRole);
  const { status: earlyBirdStatus } = useEarlyBirdStatus();

  useEffect(() => {
    if (!isAuthed || !role) return;
    if (role === 'ADMIN') navigate('/admin', { replace: true });
    else if (role === 'MASTER') navigate('/dashboard', { replace: true });
    else if (role === 'CLIENT') navigate('/client-dashboard', { replace: true });
  }, [isAuthed, role, navigate]);

  if (restoring) {
    return (
      <Box minHeight="100vh" bgcolor="background.default" py={{ xs: 6, md: 12 }}>
        <Container maxWidth="sm">
          <Box p={5} borderRadius={3} border={1} borderColor="divider" bgcolor="background.paper">
            <div>{t('auth.register.restoring')}</div>
          </Box>
        </Container>
      </Box>
    );
  }

  if (isAuthed) return <Navigate to="/" replace />;

  return (
    <Box minHeight="100vh" bgcolor="background.default" py={{ xs: 4, md: 10 }}>
      <Container maxWidth="sm">
        <Box
          sx={{
            p: { xs: 3, md: 6 },
            borderRadius: 4,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: theme.palette.mode === 'dark' ? 6 : 3,
          }}
        >
          <RegisterHeader />

          <RoleTabs
            value={selectedRole === 'CLIENT' ? 0 : 1}
            onChange={setSelectedRole}
          />

          {selectedRole === 'MASTER' && earlyBirdStatus?.isActive && (
            <EarlyBirdBanner remainingSlots={earlyBirdStatus.remainingSlots} />
          )}

          <Formik<RegisterFormValues>
            key={`${selectedRole}-${i18n.language}`}
            initialValues={form.initialValues}
            validationSchema={form.validationSchema}
            onSubmit={form.onSubmit}
            enableReinitialize
          >
            {({ handleSubmit }) => (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit(e);
                }}
                method="post"
                noValidate
              >
                <RegisterForm
                  isClient={selectedRole === 'CLIENT'}
                  isSubmitting={form.isSubmitting}
                  optionsLoading={form.optionsLoading}
                  cities={form.cities}
                  categories={form.categories}
                />
              </form>
            )}
          </Formik>
        </Box>
      </Container>
    </Box>
  );
}