import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { TrendingUp, Mail, Eye, CheckCircle, Hourglass, Ban, Rocket, ShieldCheck, Lock, History } from 'lucide-react';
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
import { extractItems } from '@/utils/data';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';
import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ProfileViewsHistoryModal } from '@/components/master/ProfileViewsHistoryModal';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const isVerified = useAppSelector(selectIsVerified);
  const stats = useMastersMyStatsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 60_000, // auto-refresh every minute
  });
  const leadsStats = useLeadsStatsQuery();
  const analytics = useAnalyticsMyQuery({ days: 14 });
  const profile = useMastersMyProfileQuery();
  const availability = useMastersGetAvailabilityStatusQuery();
  const [updateOnlineStatus, { isLoading: isUpdatingStatus }] = useMastersUpdateOnlineStatusMutation();
  const [updateAvailability] = useMastersUpdateAvailabilityStatusMutation();
  const [statusUpdateSuccess, setStatusUpdateSuccess] = useState(false);
  const [viewsHistoryOpen, setViewsHistoryOpen] = useState(false);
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
    viewsThisWeek = 0,
    viewsThisMonth = 0,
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
  const rawChartData = extractItems(analyticsResponse?.data ?? analyticsResponse);

  const toChartPoint = (item: any, getValue: (item: any) => number) => ({
    date: item?.date ? formatDateShort(item.date, locale) : '',
    value: getValue(item),
  });

  const leadsChartData = rawChartData.map((item: any) =>
    toChartPoint(item, (i) => i?.leadsCount ?? i?.leads ?? 0)
  );
  const viewsChartData = rawChartData.map((item: any) =>
    toChartPoint(item, (i) => i?.viewsCount ?? i?.views ?? 0)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      {!isVerified && (
        <Card className="mb-6 overflow-hidden border-2 border-amber-500 bg-card dark:border-amber-500/80">
          <CardContent className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 px-4 py-6 sm:px-6">
            <div className="mb-3 flex items-center gap-3">
              <ShieldCheck className="size-8 text-amber-600 dark:text-amber-500" />
              <h2 className="text-lg font-bold text-foreground">{t('dashboard.premiumStepsTitle')}</h2>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">{t('dashboard.premiumStepsIntro')}</p>
            <div className="mb-4 space-y-1 text-sm">
              <p><strong>1.</strong> {t('dashboard.premiumStep1')}</p>
              <p><strong>2.</strong> {t('dashboard.premiumStep2')}</p>
            </div>
            <Button asChild variant="default" className="font-semibold bg-amber-600 hover:bg-amber-700">
              <Link to="/dashboard/verification" className="flex items-center gap-2">
                <ShieldCheck className="size-4" />
                {t('dashboard.goToVerification')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card
        className={cn(
          'mb-6 overflow-hidden border-2 transition-all duration-300',
          isOnline ? 'border-green-500 shadow-lg dark:shadow-green-500/20' : 'border-border dark:border-transparent dark:shadow-lg dark:shadow-black/30',
        )}
      >
        <CardContent
          className={cn(
            'flex flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6',
            isOnline ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/10' : 'bg-muted/30',
          )}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <OnlineStatusBadge
                isOnline={isOnline}
                lastActivityAt={masterData?.lastActivityAt}
                variant="chip"
                size="medium"
                showLabel={true}
              />
              <Switch
                checked={isOnline}
                onCheckedChange={handleToggleOnlineStatus}
                disabled={isUpdatingStatus}
                className="data-[state=checked]:bg-green-600"
              />
            </div>
            <p className="max-w-[600px] text-sm text-muted-foreground">
              {isOnline ? t('dashboard.onlineStatusDescription') : t('dashboard.offlineStatusDescription')}
            </p>
            {statusUpdateSuccess && (
              <Alert className="border-green-500/50 bg-green-500/10 py-2">
                <AlertDescription>{t('dashboard.statusUpdated')}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="mb-6">
        {masterData?.lifetimePremium || masterData?.tariffType === 'PREMIUM' ? (
          <AvailabilityControl
            currentStatus={currentStatus}
            maxActiveLeads={maxActiveLeads}
            currentActiveLeads={currentActiveLeads}
            onUpdate={handleUpdateAvailability}
          />
        ) : (
          <Card className="border-border dark:border-transparent dark:shadow-lg dark:shadow-black/30">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <Lock className="size-6 text-muted-foreground" />
                <div>
                  <h3 className="font-semibold">{t('dashboard.availabilityControl.title')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.availabilityControl.premiumOnly')}
                  </p>
                </div>
              </div>
              <Button asChild size="sm" className="border-0 bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600">
                <Link to="/plans" className="flex items-center gap-2">
                  <Rocket className="size-4" />
                  {t('dashboard.viewPlans')}
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
      
      <Card className="mb-6 border-border dark:border-transparent dark:shadow-lg dark:shadow-black/30">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Eye className="size-5" />
            </div>
            <div className="flex flex-wrap items-baseline gap-4 sm:gap-6">
              <div>
                <p className="text-2xl font-bold leading-tight text-foreground">{viewsToday}</p>
                <p className="text-xs text-muted-foreground">
                  {t('dashboard.profileViewsToday', { count: viewsToday })}
                </p>
              </div>
              <div className="border-l border-border pl-4">
                <p className="font-semibold text-foreground">{viewsThisWeek}</p>
                <p className="text-xs text-muted-foreground">{t('dashboard.profileViewsThisWeek')}</p>
              </div>
              <div className="border-l border-border pl-4">
                <p className="font-semibold text-foreground">{viewsThisMonth}</p>
                <p className="text-xs text-muted-foreground">{t('dashboard.profileViewsThisMonth')}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="size-9 p-0 text-muted-foreground hover:text-foreground"
              onClick={() => setViewsHistoryOpen(true)}
              title={t('dashboard.viewsHistory.showHistory')}
            >
              <History className="size-4" />
              <span className="sr-only">{t('dashboard.viewsHistory.showHistory')}</span>
            </Button>
            {!masterData?.lifetimePremium && masterData?.tariffType !== 'PREMIUM' && (
              <Button asChild size="sm" className="border-0 bg-amber-600 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-xl dark:bg-amber-700 dark:hover:bg-amber-600">
                <Link to="/plans" className="flex items-center gap-2">
                  <Rocket className="size-4" />
                  {t('dashboard.viewPlans')}
                </Link>
              </Button>
            )}
            {(masterData?.lifetimePremium || masterData?.tariffType === 'PREMIUM') && (
              <Badge className="bg-amber-600 font-semibold hover:bg-amber-700">
                {masterData?.lifetimePremium ? 'PREMIUM ∞' : 'PREMIUM'}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card className="mb-6 overflow-hidden border-border shadow-sm dark:border-transparent dark:shadow-lg dark:shadow-black/30">
        <div className="border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
          <h2 className="text-lg font-bold text-foreground">{t('dashboard.keyMetrics')}</h2>
        </div>
        <CardContent className="grid grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 md:grid-cols-4">
          <StatCard title={t('dashboard.leadsToday')} value={leadsToday} icon={<Mail className="size-5 text-primary opacity-70" />} />
          <StatCard title={t('dashboard.leadsThisWeek')} value={leadsThisWeek} icon={<Mail className="size-5 text-blue-500 opacity-70" />} />
          <StatCard title={t('dashboard.leadsThisMonth')} value={leadsThisMonth} icon={<Mail className="size-5 text-green-600 opacity-70 dark:text-green-500" />} />
          <StatCard title={t('dashboard.totalLeads')} value={total} icon={<TrendingUp className="size-5 text-amber-600 opacity-70 dark:text-amber-500" />} />
        </CardContent>
      </Card>

      <Card className="mb-6 overflow-hidden border-border shadow-sm dark:border-transparent dark:shadow-lg dark:shadow-black/30">
        <div className="border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-4 sm:px-6">
          <h2 className="text-lg font-bold text-foreground">{t('dashboard.leadsByStatus')}</h2>
        </div>
        <CardContent className="grid grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 md:grid-cols-4">
          <StatCard title={t('dashboard.newLeads')} value={newLeads} icon={<Hourglass className="size-5 text-blue-500 opacity-70" />} />
          <StatCard title={t('dashboard.inProgress')} value={inProgress} icon={<Eye className="size-5 text-amber-600 opacity-70 dark:text-amber-500" />} />
          <StatCard title={t('dashboard.closed')} value={closed} icon={<CheckCircle className="size-5 text-green-600 opacity-70 dark:text-green-500" />} />
          <StatCard title={t('dashboard.spam')} value={spam} icon={<Ban className="size-5 text-destructive opacity-70" />} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="overflow-hidden border-border bg-card dark:border-transparent dark:shadow-lg dark:shadow-black/30">
          <div className="border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-3 sm:px-6">
            <h3 className="font-bold text-foreground">{t('dashboard.leadsTrend')}</h3>
          </div>
          <div className="h-80 p-4">
            {leadsChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={leadsChartData}>
                  <XAxis dataKey="date" hide={leadsChartData.length > 14} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" dot={false} stroke="hsl(var(--primary))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t('dashboard.noData')}
              </div>
            )}
          </div>
        </Card>
        <Card className="overflow-hidden border-border bg-card dark:border-transparent dark:shadow-lg dark:shadow-black/30">
          <div className="border-b border-border bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-600/15 dark:to-orange-600/15 px-4 py-3 sm:px-6">
            <h3 className="font-bold text-foreground">{t('dashboard.viewsTrend')}</h3>
          </div>
          <div className="h-80 p-4">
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
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t('dashboard.noData')}
              </div>
            )}
          </div>
        </Card>
      </div>

      <ProfileViewsHistoryModal
        open={viewsHistoryOpen}
        onOpenChange={setViewsHistoryOpen}
      />
    </div>
  );
}
