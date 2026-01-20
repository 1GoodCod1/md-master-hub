import { Box, Chip, Stack, Typography, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import FilterListIcon from '@mui/icons-material/FilterList';
import CategoryIcon from '@mui/icons-material/Category';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import StarIcon from '@mui/icons-material/Star';
import VisibilityIcon from '@mui/icons-material/Visibility';

export const QuickFiltersSection = () => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Box
            sx={{
                bgcolor: 'background.paper',
                borderRadius: 3,
                p: { xs: 3, md: 4 },
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
        >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                <FilterListIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2', fontSize: 24 }} />
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 600,
                        color: 'text.primary',
                        fontSize: { xs: '1.25rem', md: '1.5rem' },
                    }}
                >
                    {t('home.quickFilters.title')}
                </Typography>
            </Stack>
            <Typography
                variant="body1"
                sx={{
                    color: 'text.secondary',
                    fontWeight: 400,
                    mb: 3,
                    ml: 4.5,
                }}
            >
                {t('home.quickFilters.subtitle')}
            </Typography>
            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                <Chip
                    icon={<CategoryIcon sx={{ color: 'text.secondary' }} />}
                    label={t('home.quickFilters.filterByCategory')}
                    component={RouterLink}
                    to="/masters"
                    clickable
                    variant="outlined"
                    sx={{
                        textDecoration: 'none',
                        borderColor: 'divider',
                        color: 'text.primary',
                        fontWeight: 400,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                        },
                    }}
                />
                <Chip
                    icon={<LocationOnIcon sx={{ color: 'text.secondary' }} />}
                    label={t('home.quickFilters.filterByCity')}
                    component={RouterLink}
                    to="/masters"
                    clickable
                    variant="outlined"
                    sx={{
                        textDecoration: 'none',
                        borderColor: 'divider',
                        color: 'text.primary',
                        fontWeight: 400,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                        },
                    }}
                />
                <Chip
                    icon={<StarIcon sx={{ color: 'text.secondary' }} />}
                    label={t('home.quickFilters.sortByRating')}
                    component={RouterLink}
                    to="/masters?sortBy=rating&sortOrder=desc"
                    clickable
                    variant="outlined"
                    sx={{
                        textDecoration: 'none',
                        borderColor: 'divider',
                        color: 'text.primary',
                        fontWeight: 400,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                        },
                    }}
                />
                <Chip
                    icon={<VisibilityIcon sx={{ color: 'text.secondary' }} />}
                    label={t('home.quickFilters.sortByViews')}
                    component={RouterLink}
                    to="/masters?sortBy=views&sortOrder=desc"
                    clickable
                    variant="outlined"
                    sx={{
                        textDecoration: 'none',
                        borderColor: 'divider',
                        color: 'text.primary',
                        fontWeight: 400,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                        },
                    }}
                />
            </Stack>
        </Box>
    );
};
