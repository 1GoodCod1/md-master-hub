import React, { useMemo } from 'react';
import { Card, CardContent, Grid, Typography, Box, useTheme } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import StarIcon from '@mui/icons-material/Star';
import PaymentIcon from '@mui/icons-material/Payment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EmailIcon from '@mui/icons-material/Email';
import ReviewsIcon from '@mui/icons-material/Reviews';

function isFiniteNumber(v: any): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

const metricConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  totalUsers: { label: 'Total Users', icon: <PeopleIcon />, color: '#4A90E2' },
  totalMasters: { label: 'Total Masters', icon: <PersonIcon />, color: '#FF6B35' },
  totalLeads: { label: 'Total Leads', icon: <AssignmentIcon />, color: '#9B59B6' },
  totalReviews: { label: 'Total Reviews', icon: <StarIcon />, color: '#FFB800' },
  totalPayments: { label: 'Total Payments', icon: <PaymentIcon />, color: '#27AE60' },
  revenue: { label: 'Revenue', icon: <TrendingUpIcon />, color: '#27AE60' },
  newUsers: { label: 'New Users Today', icon: <PersonAddIcon />, color: '#3498DB' },
  newLeads: { label: 'New Leads Today', icon: <EmailIcon />, color: '#9B59B6' },
  newReviews: { label: 'New Reviews Today', icon: <ReviewsIcon />, color: '#FFB800' },
};

function pickMetrics(obj: any): Array<{ key: string; label: string; value: number; icon: React.ReactNode; color: string }> {
  if (!obj || typeof obj !== 'object') {
    console.warn('MetricCards: invalid data object', obj);
    return [];
  }
  
  const stats = obj.stats || obj;
  const database = stats.database || {};
  const daily = stats.daily || {};
  
  const metrics: Array<{ key: string; label: string; value: number; icon: React.ReactNode; color: string }> = [];
  
  // Database metrics - показываем даже если 0
  const dbKeys = ['totalUsers', 'totalMasters', 'totalLeads', 'totalReviews', 'totalPayments'];
  for (const key of dbKeys) {
    const value = database[key];
    if (isFiniteNumber(value) && metricConfig[key]) {
      metrics.push({
        key,
        label: metricConfig[key].label,
        value,
        icon: metricConfig[key].icon,
        color: metricConfig[key].color,
      });
    }
  }
  
  // Daily metrics - показываем даже если 0
  const dailyKeys = ['newUsers', 'newLeads', 'newReviews'];
  for (const key of dailyKeys) {
    const value = daily[key];
    if (isFiniteNumber(value) && metricConfig[key]) {
      metrics.push({
        key,
        label: metricConfig[key].label,
        value,
        icon: metricConfig[key].icon,
        color: metricConfig[key].color,
      });
    }
  }
  
  // Revenue - показываем даже если 0
  if (isFiniteNumber(daily.revenue)) {
    metrics.push({
      key: 'revenue',
      label: metricConfig.revenue.label,
      value: daily.revenue,
      icon: metricConfig.revenue.icon,
      color: metricConfig.revenue.color,
    });
  }

  return metrics.slice(0, 8);
}

export function MetricCards({ data }: { data: any }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const metrics = useMemo(() => pickMetrics(data), [data]);
  if (!metrics.length) return null;

  return (
    <Grid container spacing={2}>
      {metrics.map((m) => (
        <Grid item xs={12} sm={6} md={3} key={m.key}>
          <Card 
            variant="outlined"
            sx={{
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
              transition: 'all 0.25s ease',
              '&:hover': {
                boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.4)' : '0 4px 12px rgba(0, 0, 0, 0.1)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: isDark ? `${m.color}20` : `${m.color}15`,
                    color: m.color,
                  }}
                >
                  {m.icon}
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem' }}>
                {m.label}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {m.value.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
