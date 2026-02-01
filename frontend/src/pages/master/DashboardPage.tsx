import { Grid, Paper, Box, Container, Typography, Button, Switch, Stack, Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import MailIcon from '@mui/icons-material/Mail';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import BlockIcon from '@mui/icons-material/Block';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { useMastersMyStatsQuery, useMastersMyProfileQuery, useMastersUpdateOnlineStatusMutation, useMastersGetAvailabilityStatusQuery, useMastersUpdateAvailabilityStatusMutation } from '@/features/masters/mastersApi';
import { useLeadsStatsQuery } from '@/features/leads/leadsApi';
import { useAnalyticsMyQuery } from '@/features/analytics/analyticsApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { OnlineStatusBadge } from '@/components/ui/OnlineStatusBadge';
import { AvailabilityControl } from '@/components/master/AvailabilityControl';
import { useAppSelector } from '@/app/hooks';
import { selectIsVerified } from '@/features/auth/selectors';
import { useState, useRef, useEffect } from 'react';

export default function DashboardPage() {
  const { t } = useTranslation();
  const isVerified = useAppSelector(selectIsVerified);
  const stats = useMastersMyStatsQuery();
  const leadsStats = useLeadsStatsQuery();
  const analytics = useAnalyticsMyQuery({ days: 14 });
  const profile = useMastersMyProfileQuery();
  const availability = useMastersGetAvailabilityStatusQuery();
  const [updateOnlineStatus, { isLoading: isUpdatingStatus }] = useMastersUpdateOnlineStatusMutation();
  const [updateAvailability] = useMastersUpdateAvailabilityStatusMutation();
  const [statusUpdateSuccess, setStatusUpdateSuccess] = useState(false);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    };
  }, []);

  const masterData = (profile.data as any)?.data || profile.data || {};
  const isOnline = masterData?.isOnline || false;

  const availabilityData = (availability.data as any)?.data || availability.data || {};
  const currentStatus = availabilityData?.availabilityStatus || 'AVAILABLE';
  const maxActiveLeads = availabilityData?.maxActiveLeads || 5;
  const currentActiveLeads = availabilityData?.currentActiveLeads || 0;

  const handleToggleOnlineStatus = async () => {
    try {
      await updateOnlineStatus({ isOnline: !isOnline }).unwrap();
      setStatusUpdateSuccess(true);
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = setTimeout(() => setStatusUpdateSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update online status:', error);
    }
  };

  const handleUpdateAvailability = async (status: string, maxLeads?: number) => {
    await updateAvailability({ 
      availabilityStatus: status,
      maxActiveLeads: maxLeads 
    }).unwrap();
  };

  if (stats.isLoading || leadsStats.isLoading) {
    return <LoadingState label={t('dashboard.loading')} />;
  }
  if (stats.isError) return <ErrorState error={stats.error} onRetry={stats.refetch} />;
  if (leadsStats.isError) return <ErrorState error={leadsStats.error} onRetry={leadsStats.refetch} />;

  // Извлекаем данные из ответов API
  const statsData = (stats.data as any)?.data || stats.data || {};
  const leadsStatsData = (leadsStats.data as any)?.data || leadsStats.data || {};
  
  const {
    leadsToday = 0,
    leadsThisWeek = 0,
    leadsThisMonth = 0,
    viewsToday = 0,
  } = statsData;

  const {
    total = 0,
    byStatus = {},
  } = leadsStatsData;

  const {
    newLeads = 0,
    inProgress = 0,
    closed = 0,
    spam = 0,
  } = byStatus;
  
  const analyticsResponse = analytics.data as any;
  const analyticsData = analyticsResponse?.data || analyticsResponse || {};
  
  // Извлекаем массив данных
  let rawChartData: any[] = [];
  if (Array.isArray(analyticsData?.data)) {
    rawChartData = analyticsData.data;
  } else if (Array.isArray(analyticsData)) {
    rawChartData = analyticsData;
  } else if (Array.isArray(analyticsResponse)) {
    rawChartData = analyticsResponse;
  }

  // Преобразуем данные для графика Leads
  const leadsChartData = rawChartData.map((item: any) => ({
    date: item.date ? (typeof item.date === 'string' ? item.date : new Date(item.date).toLocaleDateString()) : '',
    value: item.leadsCount || item.leads || 0,
  }));

  // Преобразуем данные для графика Views
  const viewsChartData = rawChartData.map((item: any) => ({
    date: item.date ? (typeof item.date === 'string' ? item.date : new Date(item.date).toLocaleDateString()) : '',
    value: item.viewsCount || item.views || 0,
  }));

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      {/* Premium steps banner — for unverified masters */}
      {!isVerified && (
        <Paper
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: 3,
            border: '2px solid',
            borderColor: 'warning.main',
            overflow: 'hidden',
            bgcolor: 'background.paper',
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(234, 88, 12, 0.08) 100%)',
            boxShadow: (theme) => theme.palette.mode === 'dark'
              ? '0 8px 32px rgba(245, 158, 11, 0.2)'
              : '0 8px 32px rgba(245, 158, 11, 0.12)',
          }}
        >
          <Box sx={{ px: { xs: 3, sm: 4 }, py: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1.5 }}>
              <VerifiedUserIcon sx={{ color: 'warning.main', fontSize: 32 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {t('dashboard.premiumStepsTitle')}
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              {t('dashboard.premiumStepsIntro')}
            </Typography>
            <Stack spacing={1} sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>1.</strong> {t('dashboard.premiumStep1')}
              </Typography>
              <Typography variant="body2">
                <strong>2.</strong> {t('dashboard.premiumStep2')}
              </Typography>
            </Stack>
            <Button
              component={RouterLink}
              to="/dashboard/verification"
              variant="contained"
              color="warning"
              size="medium"
              startIcon={<VerifiedUserIcon />}
              sx={{ fontWeight: 600, textTransform: 'none' }}
            >
              {t('dashboard.goToVerification')}
            </Button>
          </Box>
        </Paper>
      )}

      {/* Online Status Control */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '2px solid',
          borderColor: isOnline ? 'success.main' : 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => isOnline
            ? (theme.palette.mode === 'dark' 
              ? '0 8px 32px rgba(74, 222, 128, 0.3)' 
              : '0 8px 32px rgba(34, 197, 94, 0.15)')
            : (theme.palette.mode === 'dark' 
              ? '0 4px 20px rgba(0,0,0,0.3)' 
              : '0 4px 20px rgba(0,0,0,0.08)'),
          mb: 3,
          transition: 'all 0.3s ease',
        }}
      >
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: isOnline
              ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, rgba(74, 222, 128, 0.12) 100%)'
              : 'linear-gradient(135deg, rgba(156, 163, 175, 0.08) 0%, rgba(107, 114, 128, 0.08) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={2} alignItems="center">
              <OnlineStatusBadge
                isOnline={isOnline}
                lastActivityAt={masterData?.lastActivityAt}
                variant="chip"
                size="medium"
                showLabel={true}
              />
              <Switch
                checked={isOnline}
                onChange={handleToggleOnlineStatus}
                disabled={isUpdatingStatus}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: 'success.main',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: 'success.main',
                  },
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 600 }}>
              {isOnline
                ? t('dashboard.onlineStatusDescription')
                : t('dashboard.offlineStatusDescription')}
            </Typography>
            {statusUpdateSuccess && (
              <Alert severity="success" sx={{ py: 0.5 }}>
                {t('dashboard.statusUpdated')}
              </Alert>
            )}
          </Stack>
        </Box>
      </Paper>

      {/* Availability Control */}
      <Box sx={{ mb: 3 }}>
        <AvailabilityControl
          currentStatus={currentStatus}
          maxActiveLeads={maxActiveLeads}
          currentActiveLeads={currentActiveLeads}
          onUpdate={handleUpdateAvailability}
        />
      </Box>
      
      {/* Profile Views Today - Prominent Feature */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '2px solid',
          borderColor: 'primary.main',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 8px 32px rgba(25, 118, 210, 0.3)' 
            : '0 8px 32px rgba(25, 118, 210, 0.15)',
          mb: 3,
        }}
      >
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.12) 0%, rgba(156, 39, 176, 0.12) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #1976d2 0%, #9c27b0 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
              }}
            >
              <VisibilityIcon sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                {viewsToday}
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                {t('dashboard.profileViewsToday', { count: viewsToday })}
              </Typography>
            </Box>
          </Box>
          {/* Показываем блок с кнопкой "Посмотреть тарифы" только для не-PREMIUM пользователей */}
          {!masterData?.lifetimePremium && masterData?.tariffType !== 'PREMIUM' && (
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600, mb: 1 }}>
                {t('dashboard.increaseReach')}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                {t('dashboard.upgradeForMore')}
              </Typography>
              <Button
                component={RouterLink}
                to="/plans"
                variant="contained"
                size="small"
                startIcon={<RocketLaunchIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #1976d2 0%, #9c27b0 100%)',
                  color: 'white',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 2.5,
                  py: 1,
                  borderRadius: 2,
                  boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #1565c0 0%, #7b1fa2 100%)',
                    boxShadow: '0 6px 16px rgba(25, 118, 210, 0.4)',
                  },
                }}
              >
                {t('dashboard.viewPlans')}
              </Button>
            </Box>
          )}
          {/* Показываем бейдж PREMIUM для пользователей с lifetimePremium */}
          {(masterData?.lifetimePremium || masterData?.tariffType === 'PREMIUM') && (
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                  boxShadow: '0 4px 12px rgba(255, 215, 0, 0.4)',
                }}
              >
                <RocketLaunchIcon sx={{ color: 'white', fontSize: 24 }} />
                <Box>
                  <Typography variant="body1" sx={{ color: 'white', fontWeight: 700 }}>
                    PREMIUM
                  </Typography>
                  {masterData?.lifetimePremium && (
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
                      Навсегда 🎉
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Paper>
      
      {/* Key Metrics Section */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
          mb: 3,
        }}
      >
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {t('dashboard.keyMetrics')}
          </Typography>
        </Box>

        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          <Grid container spacing={3}>
            {/* Leads Today */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.leadsToday')}
                value={leadsToday}
                icon={<MailIcon sx={{ color: 'primary.main', opacity: 0.7 }} />}
              />
            </Grid>

            {/* Leads This Week */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.leadsThisWeek')}
                value={leadsThisWeek}
                icon={<MailIcon sx={{ color: 'info.main', opacity: 0.7 }} />}
              />
            </Grid>

            {/* Leads This Month */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.leadsThisMonth')}
                value={leadsThisMonth}
                icon={<MailIcon sx={{ color: 'success.main', opacity: 0.7 }} />}
              />
            </Grid>

            {/* Total Leads */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.totalLeads')}
                value={total}
                icon={<TrendingUpIcon sx={{ color: 'warning.main', opacity: 0.7 }} />}
              />
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Leads by Status Section */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 20px rgba(0,0,0,0.08)',
          mb: 3,
        }}
      >
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {t('dashboard.leadsByStatus')}
          </Typography>
        </Box>

        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.newLeads')}
                value={newLeads}
                icon={<HourglassEmptyIcon sx={{ color: 'info.main', opacity: 0.7 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.inProgress')}
                value={inProgress}
                icon={<VisibilityIcon sx={{ color: 'warning.main', opacity: 0.7 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.closed')}
                value={closed}
                icon={<CheckCircleIcon sx={{ color: 'success.main', opacity: 0.7 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.spam')}
                value={spam}
                icon={<BlockIcon sx={{ color: 'error.main', opacity: 0.7 }} />}
              />
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Charts Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              background: 'linear-gradient(to bottom, rgba(255,255,255,0.95), rgba(255,255,255,1))',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 2,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {t('dashboard.leadsTrend')}
              </Typography>
            </Box>
            <Box sx={{ p: 2, height: 320 }}>
              {leadsChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={leadsChartData}>
                    <XAxis dataKey="date" hide={leadsChartData.length > 14} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" dot={false} stroke="#1976d2" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('dashboard.noData')}
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              background: 'linear-gradient(to bottom, rgba(255,255,255,0.95), rgba(255,255,255,1))',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                px: { xs: 3, sm: 4 },
                py: 2,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {t('dashboard.viewsTrend')}
              </Typography>
            </Box>
            <Box sx={{ p: 2, height: 320 }}>
              {viewsChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={viewsChartData}>
                    <XAxis dataKey="date" hide={viewsChartData.length > 14} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" dot={false} stroke="#9c27b0" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('dashboard.noData')}
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
