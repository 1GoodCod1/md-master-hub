import { Grid, Typography, Box, Stack, Chip, Avatar, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAdminDashboardQuery } from '@/features/admin/adminApi';
import { LoadingState, ErrorState } from '@/components/common/States';
import { MetricCards } from '@/components/ui/MetricCards';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PaymentIcon from '@mui/icons-material/Payment';
import { Link as RouterLink } from 'react-router-dom';

export default function AdminDashboardPage() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const q = useAdminDashboardQuery();
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  const data = q.data?.data || q.data;
  const recent = data?.recent || {};

  const localeMap: Record<string, string> = { en: 'en-GB', ru: 'ru-RU', ro: 'ro-RO' };
  const formatDate = (date: string | Date) => {
    if (!date) return '—';
    const locale = localeMap[i18n.language] || i18n.language;
    return new Date(date).toLocaleString(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRoleColor = (role: string) => {
    switch (role?.toUpperCase()) {
      case 'ADMIN': return isDark ? '#ff8a50' : '#DC143C';
      case 'MASTER': return isDark ? '#ff8a50' : '#4A90E2';
      case 'CLIENT': return isDark ? '#ff8a50' : '#27AE60';
      default: return 'text.secondary';
    }
  };

  return (
    <>
      <PageHeader title={t('admin.dashboard.title')} subtitle={t('admin.dashboard.subtitle')} />
      <SectionCard title={t('admin.dashboard.keyMetrics')}>
        <MetricCards data={data} />
      </SectionCard>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Recent Users */}
        {recent.users && recent.users.length > 0 && (
          <Grid item xs={12} md={6}>
            <SectionCard title={t('admin.dashboard.recentUsers')}>
              <Stack spacing={1.5}>
                {recent.users.slice(0, 5).map((user: any) => (
                  <Box
                    key={user.id}
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: getRoleColor(user.role),
                          fontSize: '0.875rem',
                        }}
                      >
                        {user.email?.[0]?.toUpperCase() || 'U'}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {user.email}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.phone || t('admin.dashboard.noPhone')}
                        </Typography>
                      </Box>
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        label={t(`admin.roles.${user.role}`) || user.role}
                        size="small"
                        sx={{
                          bgcolor: getRoleColor(user.role),
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: '0.7rem',
                          height: 20,
                        }}
                      />
                      {user.isVerified && (
                        <Chip
                          label="✓"
                          size="small"
                          sx={{
                            bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                            color: '#fff',
                            width: 24,
                            height: 24,
                            fontSize: '0.7rem',
                          }}
                        />
                      )}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        {/* Recent Masters */}
        {recent.masters && recent.masters.length > 0 && (
          <Grid item xs={12} md={6}>
            <SectionCard title={t('admin.dashboard.recentMasters')}>
              <Stack spacing={1.5}>
                {recent.masters.slice(0, 5).map((master: any) => (
                  <Box
                    key={master.id}
                    component={RouterLink}
                    to={`/masters/${master.slug || master.id}`}
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                        borderColor: isDark ? '#ff8a50' : '#4A90E2',
                        transform: 'translateX(4px)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                        }}
                      >
                        <PersonIcon />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {master.firstName} {master.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {master.category?.name} • {master.city?.name}
                        </Typography>
                      </Box>
                    </Box>
                    {master.tariffType && master.tariffType !== 'BASIC' && (
                      <Chip
                        label={t(`common.masterCard.${String(master.tariffType).toLowerCase()}`)}
                        size="small"
                        sx={{
                          bgcolor: '#DC143C',
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: '0.7rem',
                          height: 20,
                        }}
                      />
                    )}
                  </Box>
                ))}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        {/* Recent Leads */}
        {recent.leads && recent.leads.length > 0 && (
          <Grid item xs={12} md={6}>
            <SectionCard title={t('admin.dashboard.recentLeads')}>
              <Stack spacing={1.5}>
                {recent.leads.slice(0, 5).map((lead: any) => (
                  <Box
                    key={lead.id}
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                      <AssignmentIcon sx={{ color: isDark ? '#ff8a50' : '#9B59B6', mt: 0.5 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                          {lead.clientName || lead.clientPhone}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          {lead.message?.substring(0, 60)}...
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            label={lead.status}
                            size="small"
                            sx={{
                              bgcolor: lead.status === 'NEW' 
                                ? (isDark ? '#ff8a50' : '#4A90E2')
                                : lead.status === 'IN_PROGRESS'
                                ? '#FFB800'
                                : '#27AE60',
                              color: '#fff',
                              fontWeight: 600,
                              fontSize: '0.65rem',
                              height: 18,
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(lead.createdAt)}
                          </Typography>
                        </Stack>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        {/* Recent Payments */}
        {recent.payments && recent.payments.length > 0 && (
          <Grid item xs={12} md={6}>
            <SectionCard title={t('admin.dashboard.recentPayments')}>
              <Stack spacing={1.5}>
                {recent.payments.slice(0, 5).map((payment: any) => (
                  <Box
                    key={payment.id}
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                      <PaymentIcon sx={{ color: isDark ? '#ff8a50' : '#27AE60', mt: 0.5 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {payment.tariffType || payment.plan || t('admin.dashboard.payment')}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#ff8a50' : '#27AE60' }}>
                            {payment.amount} {payment.currency || 'MDL'}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            label={payment.status}
                            size="small"
                            sx={{
                              bgcolor: payment.status === 'SUCCESS' 
                                ? '#27AE60'
                                : payment.status === 'PENDING'
                                ? '#FFB800'
                                : '#DC143C',
                              color: '#fff',
                              fontWeight: 600,
                              fontSize: '0.65rem',
                              height: 18,
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(payment.createdAt || payment.paidAt)}
                          </Typography>
                        </Stack>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </SectionCard>
          </Grid>
        )}
      </Grid>
    </>
  );
}
