import React from 'react';
import {
  Grid,
  Paper,
  Stack,
  Typography,
  Button,
  Chip,
  Box,
  Container,
  Alert,
  Divider,
  useTheme,
  Fade,
} from '@mui/material';
import toast from 'react-hot-toast';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import UpgradeIcon from '@mui/icons-material/Upgrade';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useMastersMyProfileQuery, useMastersMyTariffQuery } from '@/features/masters/mastersApi';
import { 
  usePaymentsCreateCheckoutMutation,
  usePaymentsConfirmPendingUpgradeMutation,
  usePaymentsCancelPendingUpgradeMutation,
} from '@/features/payments/paymentsApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectPlan, selectRole } from '@/features/auth/selectors';
import { PaidTariff, TariffPlan } from '@/features/auth/plan';
import { plans, type PlanUI } from '@/types/plans';
import { effectivePlanFromMasterProfile } from '@/features/auth/plan';
import { LoadingState } from '@/components/common/States';
import { useGetActiveTariffsQuery, type Tariff } from '@/features/tariffs/tariffsApi';

function isPaidTariff(x: any): x is PaidTariff {
  return x === 'VIP' || x === 'PREMIUM';
}

export default function PlansPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const nav = useNavigate();
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const currentPlan = useAppSelector(selectPlan) ?? 'BASIC';
  const [createCheckout, checkoutState] = usePaymentsCreateCheckoutMutation();
  const [confirmPendingUpgrade, confirmState] = usePaymentsConfirmPendingUpgradeMutation();
  const [cancelPendingUpgrade, cancelState] = usePaymentsCancelPendingUpgradeMutation();
  const isClient = isAuthed && role === 'CLIENT';
  const isMaster = isAuthed && role === 'MASTER';
  const myProfile = useMastersMyProfileQuery(undefined, { skip: !isMaster });
  const myTariff = useMastersMyTariffQuery(undefined, { skip: !isMaster });
  const { data: tariffsData, isLoading: tariffsLoading } = useGetActiveTariffsQuery();

  const myMasterId: string | null =
    (myProfile.data as any)?.data?.id ??
    (myProfile.data as any)?.id ??
    (myProfile.data as any)?.master?.id ?? null;

  // Получаем данные о тарифе
  const tariffData = myTariff.data as any;
  const tariffType = tariffData?.tariffType ?? currentPlan;
  const tariffExpiresAt = tariffData?.tariffExpiresAt ? new Date(tariffData.tariffExpiresAt) : null;
  const isExpired = tariffData?.isExpired ?? (tariffExpiresAt ? tariffExpiresAt.getTime() <= Date.now() : false);
  const pendingUpgrade = tariffData?.pendingUpgrade;
  
  // Эффективный план (учитывает expiresAt)
  const effectivePlan: TariffPlan = isAuthed && myProfile.data
    ? effectivePlanFromMasterProfile((myProfile.data as any)?.data ?? (myProfile.data as any)?.master ?? myProfile.data)
    : 'BASIC';

  // Проверяем можно ли upgrade с VIP на PREMIUM (только если expiresAt близко или истек)
  const canUpgradeFromVip = effectivePlan === 'VIP' && (
    !tariffExpiresAt || 
    isExpired || 
    (tariffExpiresAt.getTime() - Date.now()) <= 2 * 24 * 60 * 60 * 1000 // 2 дня
  );

  const onBuy = async (tariffType: PaidTariff) => {
    if (!isAuthed) {
      nav('/register');
      return;
    }
  
    if (!myMasterId) {
      toast.error(t('plans.profileNotLoaded', 'Profile not loaded'));
      return;
    }
  
    try {
      const res = await createCheckout({ masterId: myMasterId, tariffType }).unwrap();
  
      // Проверяем если это pending upgrade (VIP → PREMIUM)
      if ((res as any)?.pendingUpgrade) {
        toast.success(t('plans.pendingUpgradeCreated', 'Upgrade request created. Please confirm within 12 hours.'));
        myTariff.refetch(); // Обновляем данные о тарифе
        return;
      }
  
      const url = (res as any)?.data?.checkoutUrl ?? (res as any)?.checkoutUrl ?? (res as any)?.url;
      if (url) {
        window.location.href = url;
        return;
      }
  
      toast.error(t('plans.noCheckoutUrl', 'No checkout URL'));
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('plans.checkoutFailed', 'Checkout failed'));
    }
  };

  const onConfirmPendingUpgrade = async () => {
    try {
      const res = await confirmPendingUpgrade().unwrap();
      const url = (res as any)?.data?.checkoutUrl ?? (res as any)?.checkoutUrl ?? (res as any)?.url;
      if (url) {
        window.location.href = url;
      } else {
        toast.error(t('plans.noCheckoutUrl', 'No checkout URL'));
      }
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('plans.confirmFailed', 'Failed to confirm upgrade'));
    }
  };

  const onCancelPendingUpgrade = async () => {
    try {
      await cancelPendingUpgrade().unwrap();
      toast.success(t('plans.upgradeCancelled', 'Upgrade request cancelled'));
      myTariff.refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('plans.cancelFailed', 'Failed to cancel upgrade'));
    }
  };

  const getPlanFeatures = (planName: string, plan?: typeof dbPlans[0]) => {
    // Если есть фичи из БД, используем их
    if (plan && plan.features && plan.features.length > 0) {
      return plan.features;
    }
    // Иначе используем переводы
    const planKey = planName.toLowerCase() as 'basic' | 'vip' | 'premium';
    const features = t(`plans.${planKey}.features`, { returnObjects: true }) as Record<string, string>;
    return Object.values(features || {});
  };

  // Если клиент - показываем страницу "Become a master"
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
            boxShadow: isDark 
              ? '0 4px 20px rgba(0, 0, 0, 0.3)' 
              : '0 4px 20px rgba(0, 0, 0, 0.08)',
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
            <WorkspacePremiumIcon sx={{ 
              fontSize: 40, 
              color: isDark ? '#ff8a50' : '#4A90E2',
            }} />
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, color: 'text.primary' }}>
            {t('plans.becomeMaster.title', { defaultValue: 'Become a Master' })}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: isDark ? '#ff8a50' : '#4A90E2' }}>
            {t('plans.becomeMaster.comingSoon', { defaultValue: 'Coming Soon!' })}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
            {t('plans.becomeMaster.description', { 
              defaultValue: 'We are working on the ability for clients to become masters. Stay tuned for updates!' 
            })}
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" sx={{ gap: 2 }}>
            <Button
              component={RouterLink}
              to="/"
              variant="outlined"
              sx={{
                borderColor: 'divider',
                color: 'text.primary',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            >
              {t('common.back', { defaultValue: 'Back to Home' })}
            </Button>
            <Button
              component={RouterLink}
              to="/masters"
              variant="contained"
              sx={{
                fontWeight: 600,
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
              }}
            >
              {t('plans.becomeMaster.browseMasters', { defaultValue: 'Browse Masters' })}
            </Button>
          </Stack>
        </Box>
      </Container>
    );
  }

  // Преобразуем тарифы из БД в формат plans
  const dbPlans = React.useMemo((): PlanUI[] => {
    // Extract tariffs array - handle both direct array and wrapped response
    const tariffsArray = Array.isArray(tariffsData) 
      ? tariffsData 
      : (tariffsData as any)?.data || [];
    
    if (!tariffsArray || tariffsArray.length === 0) return [...plans];

    // Используем только тарифы из БД (включая BASIC если он есть)
    const tariffPlans = tariffsArray.map((tariff: Tariff) => {
      const staticPlan = plans.find(p => p.name === tariff.type);
      return {
        name: tariff.type as 'BASIC' | 'VIP' | 'PREMIUM',
        price: tariff.price,
        description: tariff.description || staticPlan?.description || '',
        features: Array.isArray(tariff.features) ? tariff.features : [],
        highlight: tariff.type === 'VIP',
        tariffType: tariff.type === 'BASIC' ? null : tariff.type as PaidTariff,
        icon: staticPlan?.icon || null,
      };
    });

    // Если в БД нет BASIC, добавляем из статического плана
    const hasBasic = tariffPlans.some((p: PlanUI) => p.name === 'BASIC');
    if (!hasBasic) {
      const basicPlan = plans.find(p => p.name === 'BASIC') || {
        name: 'BASIC' as const,
        price: '0 MDL',
        description: 'Start and receive first leads',
        features: ['Public profile', 'Up to 5 photos', 'Receive leads', 'Reviews'],
        highlight: false,
        tariffType: null,
        icon: null,
      };
      tariffPlans.push(basicPlan);
    }

    return tariffPlans.sort((a: PlanUI, b: PlanUI) => {
      const order: Record<'BASIC' | 'VIP' | 'PREMIUM', number> = { BASIC: 0, VIP: 1, PREMIUM: 2 };
      return (order[a.name as keyof typeof order] || 0) - (order[b.name as keyof typeof order] || 0);
    });
  }, [tariffsData]);

  // Определяем какие планы показывать
  const plansToShow = isMaster
    ? dbPlans.filter((p) => {
        // Показываем текущий план
        if (p.name === effectivePlan) return true;
        // Показываем upgrade опции
        if (effectivePlan === 'BASIC' && (p.name === 'VIP' || p.name === 'PREMIUM')) return true;
        if (effectivePlan === 'VIP' && p.name === 'PREMIUM' && canUpgradeFromVip) return true;
        return false;
      })
    : dbPlans; // Для неавторизованных показываем все планы (только просмотр)

  if ((isMaster && myProfile.isLoading) || tariffsLoading) {
    return <LoadingState label={t('plans.loading', 'Loading plans...')} />;
  }

  return (
    <Fade in timeout={400}>
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box textAlign="center">
          <Typography variant="h4" fontWeight={800}>
            {isMaster ? t('plans.myPlan', 'My Plan') : t('plans.title', 'Tariff Plans')}
          </Typography>
          <Typography color="text.secondary">
            {isMaster 
              ? t('plans.myPlanSubtitle', 'Your current plan and upgrade options')
              : t('plans.subtitle', 'Choose the plan that suits you')
            }
          </Typography>
        </Box>

        {isAuthed && pendingUpgrade && (
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            <Stack spacing={2}>
              <Typography variant="body2">
                <strong>{t('plans.pendingUpgradeTitle', 'Pending Upgrade')}:</strong> {t('plans.pendingUpgradeMessage', 'You have a pending upgrade to {{tariff}}. Please confirm within {{hours}} hours.', { 
                  tariff: pendingUpgrade.to,
                  hours: Math.ceil(pendingUpgrade.hoursRemaining || 0)
                })}
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  disabled={confirmState.isLoading}
                  onClick={onConfirmPendingUpgrade}
                >
                  {t('plans.confirmUpgrade', 'Confirm & Pay')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  disabled={cancelState.isLoading}
                  onClick={onCancelPendingUpgrade}
                >
                  {t('plans.cancelUpgrade', 'Cancel')}
                </Button>
              </Stack>
            </Stack>
          </Alert>
        )}

        {isAuthed && effectivePlan !== 'BASIC' && tariffExpiresAt && !isExpired && !pendingUpgrade && (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            <Typography variant="body2">
              <strong>{t('plans.currentPlan', 'Current Plan')}:</strong> {t(`plans.${effectivePlan.toLowerCase()}.name`)}
              <br />
              <strong>{t('plans.expiresAt', 'Expires')}:</strong> {tariffExpiresAt.toLocaleDateString()}
              {canUpgradeFromVip && effectivePlan === 'VIP' && (
                <>
                  <br />
                  <strong>{t('plans.upgradeAvailable', 'Upgrade to PREMIUM available')}</strong>
                </>
              )}
            </Typography>
          </Alert>
        )}

        {isAuthed && isExpired && effectivePlan === 'BASIC' && tariffType !== 'BASIC' && (
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            <Typography variant="body2">
              {t('plans.tariffExpired', 'Your tariff has expired. Upgrade to continue using premium features.')}
            </Typography>
          </Alert>
        )}

        <Grid container spacing={3}>
          {plansToShow.map((p) => {
            const features = getPlanFeatures(p.name, p);
            const isCurrentPlan = isAuthed && p.name === effectivePlan;
            const isUpgradeOption = isAuthed && (
              (effectivePlan === 'BASIC' && (p.name === 'VIP' || p.name === 'PREMIUM')) ||
              (effectivePlan === 'VIP' && p.name === 'PREMIUM' && canUpgradeFromVip)
            );

            return (
              <Grid key={p.name} item xs={12} md={isAuthed ? 6 : 4}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 3,
                    height: '100%',
                    borderRadius: 4,
                    position: 'relative',
                    borderColor: isCurrentPlan 
                      ? 'primary.main' 
                      : p.highlight && !isAuthed
                        ? 'warning.main' 
                        : 'divider',
                    boxShadow: isCurrentPlan ? 6 : p.highlight && !isAuthed ? 6 : 0,
                    borderWidth: isCurrentPlan ? 2 : 1,
                  }}
                >
                  {isCurrentPlan && (
                    <Chip
                      color="primary"
                      label={t('plans.current', 'Current')}
                      sx={{ position: 'absolute', top: 16, right: 16 }}
                    />
                  )}
                  {p.highlight && !isAuthed && (
                    <Chip
                      color="warning"
                      label={t('plans.mostPopular', 'Most Popular')}
                      sx={{ position: 'absolute', top: 16, right: 16 }}
                    />
                  )}

                  <Stack spacing={2}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {p.icon ? p.icon : null}
                      <Typography variant="h6" fontWeight={800}>
                        {t(`plans.${p.name.toLowerCase()}.name`)}
                      </Typography>
                    </Stack>

                    <Typography variant="h5" fontWeight={900}>
                      {p.price}
                    </Typography>

                    <Typography color="text.secondary">
                      {p.description || t(`plans.${p.name.toLowerCase()}.description`)}
                    </Typography>

                    <Divider />

                    <Stack spacing={1}>
                      {features.map((f: string, idx: number) => (
                        <Stack key={idx} direction="row" spacing={1} alignItems="center">
                          <CheckCircleIcon fontSize="small" color="success" />
                          <Typography variant="body2">{f}</Typography>
                        </Stack>
                      ))}
                    </Stack>

                    {isCurrentPlan ? (
                      <Button variant="outlined" disabled fullWidth>
                        {t('plans.currentPlan', 'Current Plan')}
                      </Button>
                    ) : isUpgradeOption && isPaidTariff(p.tariffType) && isMaster ? (
                      <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        fullWidth
                        startIcon={<UpgradeIcon />}
                        disabled={checkoutState.isLoading || myProfile.isLoading}
                        onClick={() => p.tariffType && onBuy(p.tariffType)}
                        sx={{
                          fontWeight: 600,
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
                        }}
                      >
                        {t('plans.upgradeTo', 'Upgrade to')} {t(`plans.${p.name.toLowerCase()}.name`)}
                      </Button>
                    ) : isPaidTariff(p.tariffType) && isMaster ? (
                      <Button
                        variant={p.highlight ? 'contained' : 'outlined'}
                        color={p.highlight ? 'warning' : 'primary'}
                        size="large"
                        fullWidth
                        disabled={checkoutState.isLoading || myProfile.isLoading}
                        onClick={() => p.tariffType && onBuy(p.tariffType)}
                        sx={{
                          fontWeight: 600,
                          boxShadow: p.highlight ? (isDark 
                            ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                            : '0 2px 8px rgba(74, 144, 226, 0.3)') : 'none',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: p.highlight ? (isDark 
                              ? '0 4px 12px rgba(255, 138, 80, 0.4)' 
                              : '0 4px 12px rgba(74, 144, 226, 0.4)') : 'none',
                          },
                        }}
                      >
                        {t('plans.buy', 'Buy')} {t(`plans.${p.name.toLowerCase()}.name`)}
                      </Button>
                    ) : isPaidTariff(p.tariffType) && !isMaster ? (
                      <Button
                        component={RouterLink}
                        to="/register"
                        variant={p.highlight ? 'contained' : 'outlined'}
                        color={p.highlight ? 'warning' : 'primary'}
                        size="large"
                        fullWidth
                        sx={{
                          fontWeight: 600,
                          boxShadow: p.highlight ? (isDark 
                            ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                            : '0 2px 8px rgba(74, 144, 226, 0.3)') : 'none',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: p.highlight ? (isDark 
                              ? '0 4px 12px rgba(255, 138, 80, 0.4)' 
                              : '0 4px 12px rgba(74, 144, 226, 0.4)') : 'none',
                          },
                        }}
                      >
                        {t('plans.registerToBuy', { defaultValue: 'Register as Master' })}
                      </Button>
                    ) : (
                      <Button variant="outlined" disabled fullWidth>
                        {t('plans.free', 'Free')}
                      </Button>
                    )}
                  </Stack>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </Stack>
    </Container>
    </Fade>
  );
}
