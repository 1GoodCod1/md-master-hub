import { Box, Container, Grid, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';

export function Footer() {
  const { t } = useTranslation();
  const isAuthed = useAppSelector(selectIsAuthed);

  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        py: { xs: 4, md: 5 },
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        width: '100%',
      }}
    >
      <Container 
        maxWidth="xl" 
        sx={{ 
          mx: 'auto', 
          px: { xs: 2, sm: 3, md: 5 },
        }}
      >
        <Grid container spacing={5} justifyContent="center">
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" fontWeight={800} gutterBottom>
              {t('appName')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t('footer.aboutDescription')}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              {t('footer.quickLinks')}
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              <Link component={RouterLink} to="/masters" color="text.secondary" underline="hover">
                {t('footer.masters')}
              </Link>
              <Link component={RouterLink} to="/plans" color="text.secondary" underline="hover">
                {t('footer.plans')}
              </Link>
              <Link component={RouterLink} to="/how-it-works" color="text.secondary" underline="hover">
                {t('footer.howItWorks')}
              </Link>
              <Link component={RouterLink} to="/faq" color="text.secondary" underline="hover">
                {t('footer.faq')}
              </Link>
              {!isAuthed && (
                <Link component={RouterLink} to="/login" color="text.secondary" underline="hover">
                  {t('nav.login')}
                </Link>
              )}
            </Stack>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              {t('footer.support')}
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              <Link component={RouterLink} to="/contact" color="text.secondary" underline="hover">
                {t('footer.contact')}
              </Link>
              <Link component={RouterLink} to="/privacy" color="text.secondary" underline="hover">
                {t('footer.privacy')}
              </Link>
              <Link component={RouterLink} to="/terms" color="text.secondary" underline="hover">
                {t('footer.terms')}
              </Link>
            </Stack>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              {t('footer.language')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t('footer.copyright')} © {new Date().getFullYear()} {t('appName')}
            </Typography>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
