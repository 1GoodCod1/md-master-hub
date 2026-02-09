import { useTranslation } from 'react-i18next';
import { Calendar, Heart, Mail, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { RecentlyViewed } from '@/components/home/recommendations/RecentlyViewed';
import { RecommendedMasters } from '@/components/home/recommendations/RecommendedMasters';
import { useClientDashboard } from '@/hooks/client/dashboard/useClientDashboard';
import { useIsDark } from '@/hooks/useIsDark';
import DashboardMetricCard from '@/components/client/dashboard/DashboardMetricCard';

const iconClass = 'size-7';

export default function ClientDashboardPage() {
  const { t } = useTranslation();
  const isDark = useIsDark();
  const { bookingsCount, favoritesCount, leadsCount } = useClientDashboard();

  const primaryBg = isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)';
  const primaryColor = isDark ? '#ff8a50' : '#4A90E2';
  const primaryShadow = isDark ? '0 4px 12px rgba(255, 138, 80, 0.2)' : '0 4px 12px rgba(74, 144, 226, 0.15)';
  const primaryHoverShadow = isDark ? '0 12px 32px rgba(255, 138, 80, 0.25)' : '0 12px 32px rgba(74, 144, 226, 0.2)';
  const amberBg = isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 167, 38, 0.1)';
  const amberColor = isDark ? '#ffb74d' : '#FFA726';
  const amberShadow = isDark ? '0 4px 12px rgba(255, 183, 77, 0.2)' : '0 4px 12px rgba(255, 167, 38, 0.15)';
  const amberHoverShadow = isDark ? '0 12px 32px rgba(255, 183, 77, 0.25)' : '0 12px 32px rgba(255, 167, 38, 0.2)';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <PageHeader
        title={t('clientDashboard.title')}
        subtitle={t('clientDashboard.subtitle')}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
        <DashboardMetricCard
          to="/client-dashboard/bookings"
          icon={<Calendar className={iconClass} />}
          value={bookingsCount}
          label={t('clientDashboard.bookings')}
          description={t('clientDashboard.bookingsDescription')}
          iconBgColor={primaryBg}
          iconColor={primaryColor}
          iconBoxShadow={primaryShadow}
          hoverBorderColor={primaryColor}
          hoverBoxShadow={primaryHoverShadow}
        />
        <DashboardMetricCard
          to="/client-dashboard/favorites"
          icon={<Heart className={iconClass} />}
          value={favoritesCount}
          label={t('clientDashboard.favorites')}
          description={t('clientDashboard.favoritesDescription')}
          iconBgColor="rgba(220, 20, 60, 0.15)"
          iconColor="#DC143C"
          iconBoxShadow="0 4px 12px rgba(220, 20, 60, 0.2)"
          hoverBorderColor="#DC143C"
          hoverBoxShadow="0 12px 32px rgba(220, 20, 60, 0.25)"
        />
        <DashboardMetricCard
          to="/client-dashboard/leads"
          icon={<Mail className={iconClass} />}
          value={leadsCount}
          label={t('clientDashboard.myLeads')}
          description={t('clientDashboard.leadsDescription')}
          iconBgColor={primaryBg}
          iconColor={primaryColor}
          iconBoxShadow={primaryShadow}
          hoverBorderColor={primaryColor}
          hoverBoxShadow={primaryHoverShadow}
        />
        <DashboardMetricCard
          to="/client-dashboard/reports"
          icon={<AlertTriangle className={iconClass} />}
          value="—"
          label={t('clientDashboard.reports')}
          description={t('clientDashboard.reportsDescription')}
          iconBgColor={amberBg}
          iconColor={amberColor}
          iconBoxShadow={amberShadow}
          hoverBorderColor={amberColor}
          hoverBoxShadow={amberHoverShadow}
        />
      </div>

      <RecentlyViewed limit={8} />

      <RecommendedMasters limit={4} title="You might also like" />
    </div>
  );
}
