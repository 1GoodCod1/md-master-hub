import { Grid, Paper, Box, Container, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import MailIcon from '@mui/icons-material/Mail';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import BlockIcon from '@mui/icons-material/Block';
import { useMastersMyStatsQuery } from '@/features/masters/mastersApi';
import { useLeadsStatsQuery } from '@/features/leads/leadsApi';
import { useAnalyticsMyQuery } from '@/features/analytics/analyticsApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';

export default function DashboardPage() {
  const { t } = useTranslation();
  const stats = useMastersMyStatsQuery();
  const leadsStats = useLeadsStatsQuery();
  const analytics = useAnalyticsMyQuery({ days: 14 });

  if (stats.isLoading || leadsStats.isLoading) {
    return <LoadingState label={t('dashboard.loading', { defaultValue: 'Loading dashboard...' })} />;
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
                title={t('dashboard.leadsToday', { defaultValue: 'Leads Today' })}
                value={leadsToday}
                icon={<MailIcon sx={{ color: 'primary.main', opacity: 0.7 }} />}
              />
            </Grid>

            {/* Leads This Week */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.leadsThisWeek', { defaultValue: 'Leads This Week' })}
                value={leadsThisWeek}
                icon={<MailIcon sx={{ color: 'info.main', opacity: 0.7 }} />}
              />
            </Grid>

            {/* Leads This Month */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.leadsThisMonth', { defaultValue: 'Leads This Month' })}
                value={leadsThisMonth}
                icon={<MailIcon sx={{ color: 'success.main', opacity: 0.7 }} />}
              />
            </Grid>

            {/* Total Leads */}
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.totalLeads', { defaultValue: 'Total Leads' })}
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
            {t('dashboard.leadsByStatus', { defaultValue: 'Leads by Status' })}
          </Typography>
        </Box>

        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.newLeads', { defaultValue: 'New Leads' })}
                value={newLeads}
                icon={<HourglassEmptyIcon sx={{ color: 'info.main', opacity: 0.7 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.inProgress', { defaultValue: 'In Progress' })}
                value={inProgress}
                icon={<VisibilityIcon sx={{ color: 'warning.main', opacity: 0.7 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.closed', { defaultValue: 'Closed' })}
                value={closed}
                icon={<CheckCircleIcon sx={{ color: 'success.main', opacity: 0.7 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title={t('dashboard.spam', { defaultValue: 'Spam' })}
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
                    {t('dashboard.noData', { defaultValue: 'No data available' })}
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
                    {t('dashboard.noData', { defaultValue: 'No data available' })}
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
