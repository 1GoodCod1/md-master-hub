import { Card, CardContent, Stack, Box, Typography, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ReactNode } from 'react';

interface DashboardMetricCardProps {
  to: string;
  icon: ReactNode;
  value: string | number;
  label: string;
  description: string;
  iconBgColor: string;
  iconColor: string;
  iconBoxShadow: string;
  hoverBorderColor: string;
  hoverBoxShadow: string;
}

export default function DashboardMetricCard({
  to,
  icon,
  value,
  label,
  description,
  iconBgColor,
  iconColor,
  iconBoxShadow,
  hoverBorderColor,
  hoverBoxShadow,
}: DashboardMetricCardProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Card
      elevation={0}
      component={RouterLink}
      to={to}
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
          boxShadow: hoverBoxShadow,
          borderColor: hoverBorderColor,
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
              bgcolor: iconBgColor,
              color: iconColor,
              boxShadow: iconBoxShadow,
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
              {value}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
              {label}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {description}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
