import { Container, Grid, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { RecentlyViewed } from '@/components/recommendations/RecentlyViewed';
import { RecommendedMasters } from '@/components/recommendations/RecommendedMasters';
import { useClientDashboard } from '@/hooks/client/dashboard/useClientDashboard';
import DashboardMetricCard from '@/components/client/dashboard/DashboardMetricCard';

export default function ClientDashboardPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { bookingsCount, favoritesCount, leadsCount } = useClientDashboard();

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.title', { defaultValue: 'Client Dashboard' })}
        subtitle={t('clientDashboard.subtitle', { defaultValue: 'Overview of your activity' })}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <DashboardMetricCard
            to="/client-dashboard/bookings"
            icon={<CalendarTodayIcon sx={{ fontSize: 28 }} />}
            value={bookingsCount}
            label={t('clientDashboard.bookings', { defaultValue: 'Bookings' })}
            description={t('clientDashboard.bookingsDescription', { defaultValue: 'Your appointments' })}
            iconBgColor={isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)'}
            iconColor={isDark ? '#ff8a50' : '#4A90E2'}
            iconBoxShadow={isDark ? '0 4px 12px rgba(255, 138, 80, 0.2)' : '0 4px 12px rgba(74, 144, 226, 0.15)'}
            hoverBorderColor={isDark ? '#ff8a50' : '#4A90E2'}
            hoverBoxShadow={isDark ? '0 12px 32px rgba(255, 138, 80, 0.25)' : '0 12px 32px rgba(74, 144, 226, 0.2)'}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <DashboardMetricCard
            to="/client-dashboard/favorites"
            icon={<FavoriteIcon sx={{ fontSize: 28 }} />}
            value={favoritesCount}
            label={t('clientDashboard.favorites', { defaultValue: 'Favorites' })}
            description={t('clientDashboard.favoritesDescription', { defaultValue: 'Saved masters' })}
            iconBgColor="rgba(220, 20, 60, 0.15)"
            iconColor="#DC143C"
            iconBoxShadow="0 4px 12px rgba(220, 20, 60, 0.2)"
            hoverBorderColor="#DC143C"
            hoverBoxShadow="0 12px 32px rgba(220, 20, 60, 0.25)"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <DashboardMetricCard
            to="/client-dashboard/leads"
            icon={<MailOutlineOutlinedIcon sx={{ fontSize: 28 }} />}
            value={leadsCount}
            label={t('clientDashboard.myLeads', { defaultValue: 'My Leads' })}
            description={t('clientDashboard.leadsDescription', { defaultValue: 'Sent to masters' })}
            iconBgColor={isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)'}
            iconColor={isDark ? '#ff8a50' : '#4A90E2'}
            iconBoxShadow={isDark ? '0 4px 12px rgba(255, 138, 80, 0.2)' : '0 4px 12px rgba(74, 144, 226, 0.15)'}
            hoverBorderColor={isDark ? '#ff8a50' : '#4A90E2'}
            hoverBoxShadow={isDark ? '0 12px 32px rgba(255, 138, 80, 0.25)' : '0 12px 32px rgba(74, 144, 226, 0.2)'}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <DashboardMetricCard
            to="/client-dashboard/reports"
            icon={<ReportProblemIcon sx={{ fontSize: 28 }} />}
            value="—"
            label={t('clientDashboard.reports', { defaultValue: 'Reports' })}
            description={t('clientDashboard.reportsDescription', { defaultValue: 'Issue reports' })}
            iconBgColor={isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 167, 38, 0.1)'}
            iconColor={isDark ? '#ffb74d' : '#FFA726'}
            iconBoxShadow={isDark ? '0 4px 12px rgba(255, 183, 77, 0.2)' : '0 4px 12px rgba(255, 167, 38, 0.15)'}
            hoverBorderColor={isDark ? '#ffb74d' : '#FFA726'}
            hoverBoxShadow={isDark ? '0 12px 32px rgba(255, 183, 77, 0.25)' : '0 12px 32px rgba(255, 167, 38, 0.2)'}
          />
        </Grid>
      </Grid>

      {/* Recently Viewed */}
      <RecentlyViewed limit={8} horizontal={true} />

      {/* Personalized Recommendations */}
      <RecommendedMasters limit={4} title="You might also like" />
    </Container>
  );
}
