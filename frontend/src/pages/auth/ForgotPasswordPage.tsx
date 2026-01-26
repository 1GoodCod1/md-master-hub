import { Box, Container, useTheme } from '@mui/material';
import { Formik } from 'formik';
import ForgotPasswordHeader from '@/components/auth/forgot-password/ForgotPasswordHeader';
import ForgotPasswordForm from '@/components/auth/forgot-password/ForgotPasswordForm';
import { useForgotPasswordForm, type ForgotPasswordFormValues } from '@/hooks/auth/forgot-password/useForgotPasswordForm';

export default function ForgotPasswordPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const form = useForgotPasswordForm();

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
          <ForgotPasswordHeader />

          <Formik<ForgotPasswordFormValues>
            initialValues={form.initialValues}
            validationSchema={form.validationSchema}
            onSubmit={form.onSubmit}
            enableReinitialize
          >
            {({ handleSubmit }) => (
              <form onSubmit={handleSubmit}>
                <ForgotPasswordForm isSubmitting={form.isSubmitting} />
              </form>
            )}
          </Formik>
        </Box>
      </Container>
    </Box>
  );
}
