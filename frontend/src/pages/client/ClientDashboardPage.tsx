import { Container, Grid, Typography, Box, Stack, Card, CardContent, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useBookingsMyBookingsQuery } from '@/features/bookings/bookingsApi';
import { useFavoritesCountQuery } from '@/features/favorites/favoritesApi';
import { useLeadsMyListQuery } from '@/features/leads/leadsApi';
import { PageHeader } from '@/components/ui/PageHeader';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { Link as RouterLink } from 'react-router-dom';
import { RecentlyViewed } from '@/components/recommendations/RecentlyViewed';
import { RecommendedMasters } from '@/components/recommendations/RecommendedMasters';

function extractItems(resp: any): any[] {
  const root = resp?.data ?? resp;
  if (!root) return [];
  if (Array.isArray(root)) return root;
  if (Array.isArray(root.items)) return root.items;
  if (Array.isArray(root.rows)) return root.rows;
  const nested = root?.data ?? root?.result ?? null;
  if (Array.isArray(nested)) return nested;
  if (Array.isArray(nested?.items)) return nested.items;
  return [];
}

export default function ClientDashboardPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const bookings = useBookingsMyBookingsQuery();
  const favoritesCount = useFavoritesCountQuery();
  const leads = useLeadsMyListQuery();

  const bookingsList = bookings.data?.data ?? bookings.data ?? [];
  const favoritesCountValue = favoritesCount.data?.data?.count ?? favoritesCount.data?.count ?? 0;
  const leadsList = extractItems(leads.data);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.title', { defaultValue: 'Client Dashboard' })}
        subtitle={t('clientDashboard.subtitle', { defaultValue: 'Overview of your activity' })}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            component={RouterLink}
            to="/client-dashboard/bookings"
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              textDecoration: 'none',
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: isDark
                  ? '0 12px 32px rgba(255, 138, 80, 0.25)'
                  : '0 12px 32px rgba(74, 144, 226, 0.2)',
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                    color: isDark ? '#ff8a50' : '#4A90E2',
                    boxShadow: isDark
                      ? '0 4px 12px rgba(255, 138, 80, 0.2)'
                      : '0 4px 12px rgba(74, 144, 226, 0.15)',
                  }}
                >
                  <CalendarTodayIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
                    {bookingsList.length}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    {t('clientDashboard.bookings', { defaultValue: 'Bookings' })}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {t('clientDashboard.bookingsDescription', { defaultValue: 'Your appointments' })}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            component={RouterLink}
            to="/client-dashboard/favorites"
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              textDecoration: 'none',
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: '0 12px 32px rgba(220, 20, 60, 0.25)',
                borderColor: '#DC143C',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    bgcolor: 'rgba(220, 20, 60, 0.15)',
                    color: '#DC143C',
                    boxShadow: '0 4px 12px rgba(220, 20, 60, 0.2)',
                  }}
                >
                  <FavoriteIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
                    {favoritesCountValue}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    {t('clientDashboard.favorites', { defaultValue: 'Favorites' })}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {t('clientDashboard.favoritesDescription', { defaultValue: 'Saved masters' })}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            component={RouterLink}
            to="/client-dashboard/leads"
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              textDecoration: 'none',
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: isDark
                  ? '0 12px 32px rgba(255, 138, 80, 0.25)'
                  : '0 12px 32px rgba(74, 144, 226, 0.2)',
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                    color: isDark ? '#ff8a50' : '#4A90E2',
                    boxShadow: isDark
                      ? '0 4px 12px rgba(255, 138, 80, 0.2)'
                      : '0 4px 12px rgba(74, 144, 226, 0.15)',
                  }}
                >
                  <MailOutlineOutlinedIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
                    {leadsList.length}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    {t('clientDashboard.myLeads', { defaultValue: 'My Leads' })}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {t('clientDashboard.leadsDescription', { defaultValue: 'Sent to masters' })}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            component={RouterLink}
            to="/client-dashboard/reports"
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              textDecoration: 'none',
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: isDark
                  ? '0 12px 32px rgba(255, 183, 77, 0.25)'
                  : '0 12px 32px rgba(255, 167, 38, 0.2)',
                borderColor: isDark ? '#ffb74d' : '#FFA726',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    bgcolor: isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 167, 38, 0.1)',
                    color: isDark ? '#ffb74d' : '#FFA726',
                    boxShadow: isDark
                      ? '0 4px 12px rgba(255, 183, 77, 0.2)'
                      : '0 4px 12px rgba(255, 167, 38, 0.15)',
                  }}
                >
                  <ReportProblemIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
                    —
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    {t('clientDashboard.reports', { defaultValue: 'Reports' })}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {t('clientDashboard.reportsDescription', { defaultValue: 'Issue reports' })}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recently Viewed */}
      <RecentlyViewed limit={8} horizontal={true} />

      {/* Personalized Recommendations */}
      <RecommendedMasters limit={4} title="You might also like" />
    </Container>
  );
}
