import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Fade,
  useTheme,
  alpha,
  Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import HandshakeIcon from '@mui/icons-material/Handshake';
import StarIcon from '@mui/icons-material/Star';
import BadgeIcon from '@mui/icons-material/Badge';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ChatIcon from '@mui/icons-material/Chat';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';

export default function HowItWorksPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accent = theme.palette.primary.main;

  const clientSteps = [
    {
      icon: <SearchIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.step1.title'),
      description: t('howItWorks.step1.description'),
    },
    {
      icon: <PersonAddIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.step2.title'),
      description: t('howItWorks.step2.description'),
    },
    {
      icon: <HandshakeIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.step3.title'),
      description: t('howItWorks.step3.description'),
    },
    {
      icon: <StarIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.step4.title'),
      description: t('howItWorks.step4.description'),
    },
  ];

  const masterSteps = [
    {
      icon: <BadgeIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.masterStep1.title'),
      description: t('howItWorks.masterStep1.description'),
    },
    {
      icon: <VerifiedUserIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.masterStep2.title'),
      description: t('howItWorks.masterStep2.description'),
    },
    {
      icon: <ChatIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.masterStep3.title'),
      description: t('howItWorks.masterStep3.description'),
    },
    {
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      title: t('howItWorks.masterStep4.title'),
      description: t('howItWorks.masterStep4.description'),
    },
  ];

  const stepCardSx = {
    p: 3,
    height: '100%',
    borderRadius: 2.5,
    textAlign: 'center',
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    position: 'relative' as const,
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-6px)',
      boxShadow: isDark
        ? '0 12px 40px rgba(0,0,0,0.3)'
        : `0 12px 40px ${alpha(accent, 0.12)}`,
      borderColor: alpha(accent, 0.3),
    },
  };

  const renderStepCards = (steps: typeof clientSteps) =>
    steps.map((step, index) => (
      <Grid item xs={12} sm={6} md={3} key={index}>
        <Paper elevation={0} sx={stepCardSx}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: 2,
              bgcolor: alpha(accent, 0.1),
              color: accent,
              mb: 2,
            }}
          >
            {step.icon}
          </Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, mb: 1, letterSpacing: '-0.02em' }}
          >
            {step.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
            {step.description}
          </Typography>
        </Paper>
      </Grid>
    ));

  return (
    <Fade in timeout={400}>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <PageHeader
          title={t('howItWorks.title')}
          subtitle={t('howItWorks.subtitle')}
        />

        {/* For clients */}
        <Box sx={{ position: 'relative', mt: 4 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              mb: 3,
              letterSpacing: '-0.02em',
              color: 'text.primary',
            }}
          >
            {t('howItWorks.forClients')}
          </Typography>
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 120,
              left: '12.5%',
              right: '12.5%',
              height: 2,
              bgcolor: isDark ? alpha('#fff', 0.08) : alpha(accent, 0.15),
              borderRadius: 1,
            }}
          />
          <Grid container spacing={3}>
            {renderStepCards(clientSteps)}
          </Grid>
        </Box>

        {/* For masters */}
        <Box sx={{ position: 'relative', mt: 6 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              mb: 3,
              letterSpacing: '-0.02em',
              color: 'text.primary',
            }}
          >
            {t('howItWorks.forMasters')}
          </Typography>
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 120,
              left: '12.5%',
              right: '12.5%',
              height: 2,
              bgcolor: isDark ? alpha('#fff', 0.08) : alpha(accent, 0.15),
              borderRadius: 1,
            }}
          />
          <Grid container spacing={3}>
            {renderStepCards(masterSteps)}
          </Grid>
        </Box>

        <Paper
          elevation={0}
          sx={{
            mt: 5,
            p: 4,
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            background: isDark
              ? `linear-gradient(135deg, ${alpha(accent, 0.08)} 0%, ${alpha(accent, 0.04)} 100%)`
              : `linear-gradient(135deg, ${alpha(accent, 0.06)} 0%, ${alpha(accent, 0.02)} 100%)`,
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, letterSpacing: '-0.02em' }}>
            {t('howItWorks.ready.title')}
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 560, mx: 'auto', mb: 3, lineHeight: 1.7 }}
          >
            {t('howItWorks.ready.description')}
          </Typography>
          <Button
            component={RouterLink}
            to="/masters"
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            sx={{
              borderRadius: 2,
              fontWeight: 600,
              textTransform: 'none',
              px: 4,
              py: 1.5,
            }}
          >
            {t('nav.masters')}
          </Button>
        </Paper>
      </Container>
    </Fade>
  );
}
