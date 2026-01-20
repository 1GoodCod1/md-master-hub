import { Card, CardContent, Stack, Typography } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import RemoveIcon from '@mui/icons-material/Remove';

interface StatCardProps {
  title: string;
  value: string | number;
  trend?: 'up' | 'down' | 'stable';
  changePercent?: number;
  subtitle?: string;
  icon?: React.ReactNode;
}

export function StatCard({ title, value, trend, changePercent, subtitle, icon }: StatCardProps) {
  const getTrendColor = () => {
    if (trend === 'up') return 'success.main';
    if (trend === 'down') return 'error.main';
    return 'text.secondary';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUpIcon fontSize="small" />;
    if (trend === 'down') return <TrendingDownIcon fontSize="small" />;
    return <RemoveIcon fontSize="small" />;
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack spacing={1}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            {icon}
          </Stack>
          <Typography variant="h4" fontWeight={800}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
          {trend && changePercent !== undefined && (
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: getTrendColor() }}>
              {getTrendIcon()}
              <Typography variant="caption" fontWeight={600}>
                {changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}%
              </Typography>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
