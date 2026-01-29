import {
  Grid,
  Stack,
  Typography,
  Box,
  Container,
  useTheme,
  Fade,
  Button,
} from '@mui/material';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { selectRole } from '@/features/auth/selectors';
import { usePlansLogic } from '@/hooks/payments/usePlansLogic';
import { LoadingState } from '@/components/common/States';
import { PlanCard } from '@/components/payments/PlanCard';
import { PlansAlerts } from '@/components/payments/PlansAlerts';

export default function PlansPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const role = useAppSelector(selectRole);
  const isDark = theme.palette.mode === 'dark';

  const {
    isAuthed,
    isClient,
    isMaster,
    effectivePlan,
    tariffExpiresAt,
    isExpired,
    pendingUpgrade,
    lifetimePremium,
    plansToShow,
    isLoading,
    checkoutLoading,
    confirmLoading,
    cancelLoading,
    onBuy,
    onConfirmPendingUpgrade,
    onCancelPendingUpgrade,
  } = usePlansLogic();

  if (role === 'ADMIN') {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 4, md: 8 } }}>
        <Box
          sx={{
            textAlign: 'center',
            p: { xs: 4, md: 6 },
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: isDark ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
              mb: 3,
              boxShadow: isDark
                ? '0 4px 12px rgba(255, 138, 80, 0.2)'
                : '0 4px 12px rgba(74, 144, 226, 0.15)',
            }}
          >
            <WorkspacePremiumIcon sx={{ fontSize: 40, color: isDark ? '#ff8a50' : '#4A90E2' }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: 'text.primary' }}>
            {t('plans.adminView.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('plans.adminView.subtitle')}
          </Typography>
          <Button component={RouterLink} to="/admin/tariffs" variant="contained" size="large">
            {t('plans.adminView.goToAdmin')}
          </Button>
        </Box>
      </Container>
    );
  }

  if (isClient) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
        <Box
          sx={{
            textAlign: 'center',
            p: { xs: 4, md: 6 },
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: isDark ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
              mb: 3,
              boxShadow: isDark
                ? '0 4px 12px rgba(255, 138, 80, 0.2)'
                : '0 4px 12px rgba(74, 144, 226, 0.15)',
            }}
          >
            <WorkspacePremiumIcon sx={{ fontSize: 40, color: isDark ? '#ff8a50' : '#4A90E2' }} />
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, color: 'text.primary' }}>
            {t('plans.becomeMaster.title')}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: isDark ? '#ff8a50' : '#4A90E2' }}>
            {t('plans.becomeMaster.comingSoon')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
            {t('plans.becomeMaster.description')}
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" sx={{ gap: 2 }}>
            <Button component={RouterLink} to="/" variant="outlined">
              {t('common.back')}
            </Button>
            <Button component={RouterLink} to="/masters" variant="contained">
              {t('plans.becomeMaster.browseMasters')}
            </Button>
          </Stack>
        </Box>
      </Container>
    );
  }

  if (isLoading) {
    return <LoadingState label={t('plans.loading')} />;
  }

  return (
    <Fade in timeout={400}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack spacing={3}>
          <Box textAlign="center">
            <Typography variant="h4" fontWeight={800}>
              {isMaster ? t('plans.myPlan') : t('plans.title')}
            </Typography>
            <Typography color="text.secondary">
              {isMaster
                ? t('plans.myPlanSubtitle')
                : t('plans.subtitle')
              }
            </Typography>
          </Box>

          <PlansAlerts
            isAuthed={isAuthed}
            effectivePlan={effectivePlan}
            tariffExpiresAt={tariffExpiresAt}
            isExpired={isExpired}
            pendingUpgrade={pendingUpgrade}
            lifetimePremium={lifetimePremium}
            confirmLoading={confirmLoading}
            cancelLoading={cancelLoading}
            onConfirmUpgrade={onConfirmPendingUpgrade}
            onCancelUpgrade={onCancelPendingUpgrade}
          />

          <Grid container spacing={3}>
            {plansToShow.map((p) => {
              const isUpgradeOption = isAuthed && (
                (effectivePlan === 'BASIC' && (p.name === 'VIP' || p.name === 'PREMIUM')) ||
                (effectivePlan === 'VIP' && p.name === 'PREMIUM') // Simplified upgrade check for visibility
              );

              return (
                <Grid key={p.name} item xs={12} md={isAuthed ? 6 : 4}>
                  <PlanCard
                    plan={p}
                    isAuthed={isAuthed}
                    isMaster={isMaster}
                    effectivePlan={effectivePlan}
                    isUpgradeOption={isUpgradeOption}
                    checkoutLoading={checkoutLoading}
                    onBuy={onBuy}
                  />
                </Grid>
              );
            })}
          </Grid>
        </Stack>
      </Container>
    </Fade>
  );
}
