import { useState } from 'react';
import {
  Grid,
  Box,
  Stack,
  Tabs,
  Tab,
  Chip,
  Alert,
  Card,
  CardContent,
  Typography,
  Paper,
  Container,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RateReviewIcon from '@mui/icons-material/RateReview';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import { useAnalyticsMyQuery } from '@/features/analytics/analyticsApi';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import { useAppSelector } from '@/app/hooks';
import { selectPlan } from '@/features/auth/selectors';
import { exportService } from '@/features/export/exportApi';
import DownloadIcon from '@mui/icons-material/Download';
import toast from 'react-hot-toast';
import { LoadingState, ErrorState } from '@/components/common/States';
import { LineChartCard } from '@/components/ui/LineChartCard';
import { BarChartCard } from '@/components/ui/BarChartCard';
import { StatCard } from '@/components/ui/StatCard';
import { PageHeader } from '@/components/ui/PageHeader';

export default function AnalyticsPage() {
  const { t } = useTranslation();
  const plan = useAppSelector(selectPlan) ?? 'BASIC';
  const isPremium = plan === 'PREMIUM';
  const isVip = plan === 'VIP';
  
  // Для VIP: 7 дней, для PREMIUM: 30 дней
  const defaultDays = isPremium ? 30 : 7;
  const [activeTab, setActiveTab] = useState(0);

  const { data: analytics, isLoading, error, refetch } = useAnalyticsMyQuery({ days: defaultDays });
  
  const myProfile = useMastersMyProfileQuery();
  const masterId = (myProfile.data as any)?.data?.id ?? (myProfile.data as any)?.id ?? null;
  const accessToken = useAppSelector((state) => state.auth.tokens?.accessToken);

  if (isLoading) return <LoadingState label={t('analyticsPage.loading', 'Загрузка аналитики...')} />;
  if (error) return <ErrorState error={error as any} onRetry={refetch} />;

  const data = analytics as any;
  
  // Безопасное извлечение данных (API может возвращать данные в обертке)
  const analyticsData = data?.data || data || {};
  const summary = analyticsData?.summary || data?.summary || {};
  const trends = analyticsData?.trends || data?.trends;
  const conversion = analyticsData?.conversion || data?.conversion;
  const comparison = analyticsData?.comparison || data?.comparison;
  const forecast = analyticsData?.forecast || data?.forecast;
  const peakHours = Array.isArray(analyticsData?.peakHours) ? analyticsData.peakHours : (Array.isArray(data?.peakHours) ? data.peakHours : []);
  const topSources = Array.isArray(analyticsData?.topSources) ? analyticsData.topSources : (Array.isArray(data?.topSources) ? data.topSources : []);

  // Преобразуем данные для графиков - безопасно проверяем что это массив
  const rawData = analyticsData?.data || data?.data;
  const chartData = Array.isArray(rawData) 
    ? rawData.map((item: any) => ({
        date: item.date || '',
        leads: item.leadsCount || 0,
        views: item.viewsCount || 0,
        reviews: item.reviewsCount || 0,
        revenue: item.revenue || 0,
        rating: item.rating || 0,
      }))
    : [];

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('analyticsPage.title', 'Аналитика')}
        subtitle={
          isPremium
            ? t('analyticsPage.subtitleBoost', 'Расширенная аналитика и прогнозы')
            : t('analyticsPage.subtitleVip', 'Базовая аналитика и тренды')
        }
        actions={
          <Stack direction="row" spacing={1} alignItems="center">
            {isPremium && (
              <Chip
                icon={<AssessmentIcon />}
                label={t('analyticsPage.premiumBadge', 'PREMIUM - Расширенная аналитика')}
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            )}
            {isPremium && masterId && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={async () => {
                  try {
                    await exportService.exportAnalyticsPDF(masterId, accessToken);
                    toast.success(t('export.analyticsPDFSuccess'));
                  } catch (error: any) {
                    toast.error(error?.message || t('export.exportFailed'));
                  }
                }}
              >
                {t('export.exportPDF')}
              </Button>
            )}
          </Stack>
        }
      />

      {/* Основные метрики */}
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
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
            {t('analyticsPage.summary', 'Основные показатели')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
            {t('analyticsPage.summarySubtitle', 'За последние {{days}} дней', { days: defaultDays })}
          </Typography>
        </Box>
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={6} md={3}>
              <StatCard
                title={t('analyticsPage.totalLeads', 'Всего лидов')}
                value={summary.totalLeads || 0}
                trend={trends?.leadsTrend}
                changePercent={trends?.leadsChangePercent}
                icon={<TrendingUpIcon sx={{ color: 'primary.main', opacity: 0.7 }} />}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                title={t('analyticsPage.totalViews', 'Просмотры')}
                value={summary.totalViews || 0}
                trend={trends?.viewsTrend}
                changePercent={trends?.viewsChangePercent}
                icon={<VisibilityIcon sx={{ color: 'info.main', opacity: 0.7 }} />}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                title={t('analyticsPage.totalReviews', 'Отзывы')}
                value={summary.totalReviews || 0}
                icon={<RateReviewIcon sx={{ color: 'warning.main', opacity: 0.7 }} />}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                title={t('analyticsPage.totalRevenue', 'Выручка')}
                value={`${summary.totalRevenue || 0} MDL`}
                trend={trends?.revenueTrend}
                changePercent={trends?.revenueChangePercent}
                icon={<AttachMoneyIcon sx={{ color: 'success.main', opacity: 0.7 }} />}
              />
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Расширенные метрики для PREMIUM */}
      {isPremium && conversion && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.95), rgba(255,255,255,1))',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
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
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
              {t('analyticsPage.conversion', 'Конверсия')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
              {t('analyticsPage.conversionSubtitle', 'Эффективность конверсии')}
            </Typography>
          </Box>
          <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <StatCard
                  title={t('analyticsPage.viewsToLeads', 'Просмотры → Лиды')}
                  value={`${conversion.viewsToLeads?.toFixed(2) || 0}%`}
                  subtitle={t('analyticsPage.conversionRate', 'Конверсия')}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title={t('analyticsPage.leadsToReviews', 'Лиды → Отзывы')}
                  value={`${conversion.leadsToReviews?.toFixed(2) || 0}%`}
                  subtitle={t('analyticsPage.conversionRate', 'Конверсия')}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title={t('analyticsPage.avgResponseTime', 'Среднее время ответа')}
                  value={`${conversion.avgResponseTime?.toFixed(1) || 0} ч`}
                  subtitle={t('analyticsPage.responseTime', 'Время ответа на лиды')}
                />
              </Grid>
            </Grid>
          </Box>
        </Paper>
      )}

      {/* Сравнение для PREMIUM */}
      {isPremium && comparison && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.95), rgba(255,255,255,1))',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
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
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
              {t('analyticsPage.comparison', 'Сравнение с конкурентами')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
              {t('analyticsPage.comparisonSubtitle', 'Ваша позиция в категории и городе')}
            </Typography>
          </Box>
          <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card 
                  variant="outlined"
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                      {t('analyticsPage.categoryAverage', 'Средние показатели в категории')}
                    </Typography>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {t('analyticsPage.avgLeads', 'Средние лиды')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {comparison.categoryAvg?.avgLeads?.toFixed(1) || 0}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {t('analyticsPage.avgViews', 'Средние просмотры')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {comparison.categoryAvg?.avgViews?.toFixed(1) || 0}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {t('analyticsPage.yourPosition', 'Ваша позиция')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                          #{comparison.position?.inCategory || 'N/A'}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card 
                  variant="outlined"
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                      {t('analyticsPage.cityAverage', 'Средние показатели в городе')}
                    </Typography>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {t('analyticsPage.avgLeads', 'Средние лиды')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {comparison.cityAvg?.avgLeads?.toFixed(1) || 0}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {t('analyticsPage.avgViews', 'Средние просмотры')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {comparison.cityAvg?.avgViews?.toFixed(1) || 0}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {t('analyticsPage.yourPosition', 'Ваша позиция')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                          #{comparison.position?.inCity || 'N/A'}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      )}

      {/* Прогноз для PREMIUM */}
      {isPremium && forecast && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.95), rgba(255,255,255,1))',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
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
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
              {t('analyticsPage.forecast', 'Прогноз на следующую неделю')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
              {t('analyticsPage.forecastSubtitle', 'Прогнозируемые показатели')}
            </Typography>
          </Box>
          <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <StatCard
                  title={t('analyticsPage.forecastLeads', 'Прогноз лидов')}
                  value={forecast.nextWeekLeads || 0}
                  subtitle={t('analyticsPage.confidence', 'Уверенность: {{confidence}}%', { confidence: forecast.confidence || 0 })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title={t('analyticsPage.forecastViews', 'Прогноз просмотров')}
                  value={forecast.nextWeekViews || 0}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title={t('analyticsPage.forecastRevenue', 'Прогноз выручки')}
                  value={`${forecast.nextWeekRevenue || 0} MDL`}
                />
              </Grid>
            </Grid>
          </Box>
        </Paper>
      )}

      {/* Графики */}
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
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
            {t('analyticsPage.charts', 'Графики')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
            {t('analyticsPage.chartsSubtitle', 'Визуализация данных')}
          </Typography>
        </Box>
        <Box sx={{ px: { xs: 3, sm: 4 }, py: 4 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 3 }}>
            <Tab label={t('analyticsPage.tabOverview', 'Обзор')} />
            {isPremium && <Tab label={t('analyticsPage.tabDetails', 'Детали')} />}
          </Tabs>

          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <LineChartCard
                  title={t('analyticsPage.leadsChart', 'Лиды')}
                  data={chartData.map((d: any) => ({ date: d.date, value: d.leads }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <LineChartCard
                  title={t('analyticsPage.viewsChart', 'Просмотры')}
                  data={chartData.map((d: any) => ({ date: d.date, value: d.views }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <LineChartCard
                  title={t('analyticsPage.reviewsChart', 'Отзывы')}
                  data={chartData.map((d: any) => ({ date: d.date, value: d.reviews }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <LineChartCard
                  title={t('analyticsPage.revenueChart', 'Выручка')}
                  data={chartData.map((d: any) => ({ date: d.date, value: d.revenue }))}
                />
              </Grid>
            </Grid>
          )}

          {activeTab === 1 && isPremium && (
            <Grid container spacing={3}>
              {peakHours.length > 0 && (
                <Grid item xs={12} md={6}>
                  <BarChartCard
                    title={t('analyticsPage.peakHours', 'Пиковые часы')}
                    data={peakHours.map((h: any) => ({
                      hour: `${h.hour}:00`,
                      leads: h.leadsCount,
                      views: h.viewsCount,
                    }))}
                    xKey="hour"
                  />
                </Grid>
              )}
              {topSources.length > 0 && (
                <Grid item xs={12} md={6}>
                  <BarChartCard
                    title={t('analyticsPage.topSources', 'Топ источники')}
                    data={topSources.map((s: any) => ({
                      source: s.source,
                      leads: s.leads,
                      views: s.views,
                    }))}
                    xKey="source"
                  />
                </Grid>
              )}
              <Grid item xs={12} md={6}>
                <LineChartCard
                  title={t('analyticsPage.ratingChart', 'Рейтинг')}
                  data={chartData.map((d: any) => ({ date: d.date, value: d.rating }))}
                />
              </Grid>
            </Grid>
          )}
        </Box>
      </Paper>

      {/* Информация о тарифе */}
      {!isPremium && !isVip && (
        <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
          {t('analyticsPage.upgradeMessage', 'Обновите тариф до VIP или PREMIUM для доступа к аналитике')}
        </Alert>
      )}
    </Container>
  );
}
