import { Box, Button, Stack, Typography, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import FilterListIcon from '@mui/icons-material/FilterList';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

const filterButtonSx = (isDark: boolean) => ({
    textDecoration: 'none',
    borderColor: 'divider',
    color: 'text.primary',
    fontWeight: 500,
    borderRadius: 2,
    textTransform: 'none',
    px: 2.5,
    py: 1.25,
    transition: 'all 0.2s ease',
    '&:hover': {
        borderColor: isDark ? '#ff8a50' : '#4A90E2',
        bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
    },
});

export const QuickFiltersSection = () => {
    const { t } = useTranslation();
    const isDark = useTheme().palette.mode === 'dark';

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <Box
                sx={{
                    width: '100%',
                    maxWidth: 760,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    p: { xs: 2.5, sm: 3, md: 3.5 },
                    border: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Stack direction="row" alignItems="center" justifyContent="center" spacing={1.5} sx={{ mb: 1 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 36,
                                height: 36,
                                borderRadius: '50%',
                                bgcolor: isDark ? 'rgba(255, 138, 80, 0.12)' : 'rgba(74, 144, 226, 0.1)',
                                color: isDark ? '#ff8a50' : '#4A90E2',
                            }}
                        >
                            <FilterListIcon sx={{ fontSize: 20 }} />
                        </Box>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary', fontSize: { xs: '1.2rem', md: '1.4rem' } }}>
                            {t('home.quickFilters.title')}
                        </Typography>
                    </Stack>
                    <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400, fontSize: '0.9375rem' }}>
                        {t('home.quickFilters.subtitle')}
                    </Typography>
                </Box>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" useFlexGap justifyContent="center">
                <Button
                    component={RouterLink}
                    to="/masters"
                    variant="outlined"
                    startIcon={<PersonOutlineIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(isDark)}
                >
                    {t('home.quickFilters.filterByCategory')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/masters"
                    variant="outlined"
                    startIcon={<LocationOnOutlinedIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(isDark)}
                >
                    {t('home.quickFilters.filterByCity')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/masters?sortBy=rating&sortOrder=desc"
                    variant="outlined"
                    startIcon={<StarBorderOutlinedIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(isDark)}
                >
                    {t('home.quickFilters.sortByRating')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/masters?sortBy=views&sortOrder=desc"
                    variant="outlined"
                    startIcon={<VisibilityOutlinedIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(isDark)}
                >
                    {t('home.quickFilters.sortByViews')}
                </Button>
                </Stack>
            </Box>
        </Box>
    );
};
