import { useSearchParams } from 'react-router-dom';
import { Box, Container, Card, CardContent } from '@mui/material';
import { Formik } from 'formik';
import ResetPasswordHeader from '@/components/auth/reset-password/ResetPasswordHeader';
import ResetPasswordForm from '@/components/auth/reset-password/ResetPasswordForm';
import InvalidTokenView from '@/components/auth/reset-password/InvalidTokenView';
import { useResetPasswordForm, type ResetPasswordFormValues } from '@/hooks/auth/reset-password/useResetPasswordForm';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const form = useResetPasswordForm(token || '');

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
              <InvalidTokenView />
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
            <ResetPasswordHeader />

            <Formik<ResetPasswordFormValues>
              initialValues={form.initialValues}
              validationSchema={form.validationSchema}
              onSubmit={form.onSubmit}
              enableReinitialize
            >
              {({ handleSubmit }) => (
                <form onSubmit={handleSubmit}>
                  <ResetPasswordForm isSubmitting={form.isSubmitting} />
                </form>
              )}
            </Formik>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
