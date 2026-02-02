import {
  Box,
  Container,
  Grid,
  Link,
  Stack,
  Typography,
  TextField,
  Button,
  InputAdornment,
  useTheme,
  alpha,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import { useState } from 'react';
import EmailIcon from '@mui/icons-material/Email';
import toast from 'react-hot-toast';

export function Footer() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isAuthed = useAppSelector(selectIsAuthed);
  const isDark = theme.palette.mode === 'dark';
  const accent = theme.palette.primary.main;

  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success(t('footer.newsletterSuccess'));
    setEmail('');
  };

  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: isDark ? alpha('#0F172A', 0.5) : 'background.paper',
        width: '100%',
      }}
    >
      {/* Newsletter section */}
      <Box
        sx={{
          py: 4,
          px: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: isDark ? alpha(accent, 0.04) : alpha(accent, 0.03),
        }}
      >
        <Container maxWidth="lg">
          <Box
            component="form"
            onSubmit={handleNewsletterSubmit}
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 2,
              maxWidth: 560,
              mx: 'auto',
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}
              >
                {t('footer.newsletterTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('footer.newsletterDescription')}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ minWidth: { sm: 320 } }}>
              <TextField
                size="small"
                placeholder={t('footer.newsletterPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 },
                }}
                sx={{ flex: 1 }}
              />
              <Button
                type="submit"
                variant="contained"
                sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none', minWidth: 120 }}
              >
                {t('footer.newsletterButton')}
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* Main footer */}
      <Box sx={{ py: { xs: 4, md: 5 } }}>
        <Container
          maxWidth="xl"
          sx={{
            mx: 'auto',
            px: { xs: 2, sm: 3, md: 5 },
          }}
        >
          <Grid container spacing={5} justifyContent="space-between">
            <Grid item xs={12} md={4}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, letterSpacing: '-0.02em', mb: 1.5 }}
              >
                {t('appName')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {t('footer.aboutDescription')}
              </Typography>
            </Grid>

            <Grid item xs={6} sm={4} md={2}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, mb: 1.5, letterSpacing: '0.02em' }}
              >
                {t('footer.quickLinks')}
              </Typography>
              <Stack spacing={1.5}>
                <Link
                  component={RouterLink}
                  to="/masters"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.masters')}
                </Link>
                <Link
                  component={RouterLink}
                  to="/plans"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.plans')}
                </Link>
                <Link
                  component={RouterLink}
                  to="/how-it-works"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.howItWorks')}
                </Link>
                <Link
                  component={RouterLink}
                  to="/faq"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.faq')}
                </Link>
                {!isAuthed && (
                  <Link
                    component={RouterLink}
                    to="/login"
                    color="text.secondary"
                    underline="hover"
                    sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                  >
                    {t('nav.login')}
                  </Link>
                )}
              </Stack>
            </Grid>

            <Grid item xs={6} sm={4} md={2}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, mb: 1.5, letterSpacing: '0.02em' }}
              >
                {t('footer.support')}
              </Typography>
              <Stack spacing={1.5}>
                <Link
                  component={RouterLink}
                  to="/contact"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.contact')}
                </Link>
                <Link
                  component={RouterLink}
                  to="/privacy"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.privacy')}
                </Link>
                <Link
                  component={RouterLink}
                  to="/terms"
                  color="text.secondary"
                  underline="hover"
                  sx={{ fontSize: '0.9375rem', '&:hover': { color: accent } }}
                >
                  {t('footer.terms')}
                </Link>
              </Stack>
            </Grid>
          </Grid>

          <Box
            sx={{
              mt: 5,
              pt: 3,
              borderTop: '1px solid',
              borderColor: 'divider',
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} {t('appName')}. {t('footer.copyright')}
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
