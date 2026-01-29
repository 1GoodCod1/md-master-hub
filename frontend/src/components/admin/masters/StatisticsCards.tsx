import { useTranslation } from 'react-i18next';
import { Grid, Paper, Typography, Box, Stack, useTheme } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import StarIcon from '@mui/icons-material/Star';
import PeopleIcon from '@mui/icons-material/People';

interface StatisticsCardsProps {
  totalMasters: number;
  verifiedMasters: number;
  featuredMasters: number;
  avgRating: string;
}

export default function StatisticsCards({
  totalMasters,
  verifiedMasters,
  featuredMasters,
  avgRating,
}: StatisticsCardsProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid item xs={12} sm={6} md={3}>
        <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(123, 44, 191, 0.15) 0%, rgba(123, 44, 191, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(106, 76, 147, 0.1) 0%, rgba(106, 76, 147, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(123, 44, 191, 0.3)' : 'rgba(106, 76, 147, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(123, 44, 191, 0.3)'
                : '0 8px 24px rgba(106, 76, 147, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                boxShadow: '0 4px 12px rgba(123, 44, 191, 0.3)',
              }}
            >
              <WorkIcon sx={{ fontSize: 28, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                {totalMasters}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {t('admin.masters.totalMasters')}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Paper
          sx={{
            p: 3,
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
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
                boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
              }}
            >
              <VerifiedUserIcon sx={{ fontSize: 28, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                {verifiedMasters}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {t('admin.masters.verifiedMasters')}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Paper
          sx={{
            p: 3,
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
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #FFB800 0%, #FFA000 100%)',
                boxShadow: '0 4px 12px rgba(255, 184, 0, 0.3)',
              }}
            >
              <StarIcon sx={{ fontSize: 28, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                {avgRating}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {t('admin.masters.avgRating')}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            background: isDark
              ? 'linear-gradient(135deg, rgba(220, 20, 60, 0.15) 0%, rgba(220, 20, 60, 0.05) 100%)'
              : 'linear-gradient(135deg, rgba(220, 20, 60, 0.1) 0%, rgba(220, 20, 60, 0.02) 100%)',
            border: '1px solid',
            borderColor: isDark ? 'rgba(220, 20, 60, 0.3)' : 'rgba(220, 20, 60, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 8px 24px rgba(220, 20, 60, 0.3)'
                : '0 8px 24px rgba(220, 20, 60, 0.2)',
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #DC143C 0%, #B0122E 100%)',
                boxShadow: '0 4px 12px rgba(220, 20, 60, 0.3)',
              }}
            >
              <PeopleIcon sx={{ fontSize: 28, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                {featuredMasters}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {t('admin.masters.featuredMasters')}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  );
}
