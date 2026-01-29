import { 
  Container, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
} from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { LoginHistory } from '@/components/security/LoginHistory';
import { ChangePasswordForm } from '@/components/security/ChangePasswordForm';
import { useTranslation } from 'react-i18next';

export default function SecuritySettingsPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('security.settingsTitle')}
        subtitle={t('security.subtitle')}
      />

      <Grid container spacing={3}>
        {/* Change Password Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('security.changePassword')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('security.changePasswordDescription')}
              </Typography>
              <ChangePasswordForm />
            </CardContent>
          </Card>
        </Grid>

        {/* Login History Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('security.loginHistory')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('security.loginHistoryDescription')}
              </Typography>
              <LoginHistory />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
