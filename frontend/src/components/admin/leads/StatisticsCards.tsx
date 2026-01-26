import { Grid, Paper, Typography, Box, Stack, useTheme } from '@mui/material';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import FiberNewIcon from '@mui/icons-material/FiberNew';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';

interface StatisticsCardsProps {
  totalLeads: number;
  newLeads: number;
  inProgressLeads: number;
  closedLeads: number;
  premiumLeads: number;
}

export default function StatisticsCards({
  totalLeads,
  newLeads,
  inProgressLeads,
  closedLeads,
  premiumLeads,
}: StatisticsCardsProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid item xs={12} sm={6} md={2.4}>
        <Paper
          sx={{
            p: 2.5,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(74, 144, 226, 0.15) 0%, rgba(74, 144, 226, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(74, 144, 226, 0.1) 0%, rgba(74, 144, 226, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(74, 144, 226, 0.3)'
                : '0 8px 24px rgba(74, 144, 226, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
                boxShadow: '0 4px 12px rgba(74, 144, 226, 0.3)',
              }}
            >
              <LeaderboardIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                {totalLeads}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                Total
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={2.4}>
        <Paper
          sx={{
            p: 2.5,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(46, 204, 113, 0.15) 0%, rgba(46, 204, 113, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(46, 204, 113, 0.1) 0%, rgba(46, 204, 113, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(46, 204, 113, 0.3)' : 'rgba(46, 204, 113, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(46, 204, 113, 0.3)'
                : '0 8px 24px rgba(46, 204, 113, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #2ECC71 0%, #27AE60 100%)',
                boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)',
              }}
            >
              <FiberNewIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                {newLeads}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                New
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={2.4}>
        <Paper
          sx={{
            p: 2.5,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(243, 156, 18, 0.15) 0%, rgba(243, 156, 18, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(243, 156, 18, 0.1) 0%, rgba(243, 156, 18, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(243, 156, 18, 0.3)' : 'rgba(243, 156, 18, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(243, 156, 18, 0.3)'
                : '0 8px 24px rgba(243, 156, 18, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #F39C12 0%, #D68910 100%)',
                boxShadow: '0 4px 12px rgba(243, 156, 18, 0.3)',
              }}
            >
              <HourglassEmptyIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                {inProgressLeads}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                In Progress
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={2.4}>
        <Paper
          sx={{
            p: 2.5,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(39, 174, 96, 0.15) 0%, rgba(39, 174, 96, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(39, 174, 96, 0.1) 0%, rgba(39, 174, 96, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(39, 174, 96, 0.3)' : 'rgba(39, 174, 96, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(39, 174, 96, 0.3)'
                : '0 8px 24px rgba(39, 174, 96, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
                boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
              }}
            >
              <CheckCircleIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                {closedLeads}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                Closed
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={2.4}>
        <Paper
          sx={{
            p: 2.5,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(255, 184, 0, 0.15) 0%, rgba(255, 184, 0, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(255, 184, 0, 0.1) 0%, rgba(255, 184, 0, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(255, 184, 0, 0.3)' : 'rgba(255, 184, 0, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(255, 184, 0, 0.3)'
                : '0 8px 24px rgba(255, 184, 0, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #FFB800 0%, #FFA000 100%)',
                boxShadow: '0 4px 12px rgba(255, 184, 0, 0.3)',
              }}
            >
              <StarIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.3 }}>
                {premiumLeads}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                Premium
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  );
}
