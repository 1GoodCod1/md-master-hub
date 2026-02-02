import { Box, Button, Stack, Typography, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import FilterListIcon from '@mui/icons-material/FilterList';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

const filterButtonSx = (theme: any) => ({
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
        borderColor: theme.palette.primary.main,
        bgcolor: 'rgba(13, 148, 136, 0.06)',
    },
});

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
                boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.2)' : '0 2px 12px rgba(13, 148, 136, 0.06)',
            }}
        >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                    }}
                >
                    <FilterListIcon sx={{ fontSize: 22 }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary', fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
                    {t('home.quickFilters.title')}
                </Typography>
            </Stack>
            <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400, mb: 3, ml: 6 }}>
                {t('home.quickFilters.subtitle')}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" useFlexGap>
                <Button
                    component={RouterLink}
                    to="/masters"
                    variant="outlined"
                    startIcon={<PersonOutlineIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(theme)}
                >
                    {t('home.quickFilters.filterByCategory')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/masters"
                    variant="outlined"
                    startIcon={<LocationOnOutlinedIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(theme)}
                >
                    {t('home.quickFilters.filterByCity')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/masters?sortBy=rating&sortOrder=desc"
                    variant="outlined"
                    startIcon={<StarBorderOutlinedIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(theme)}
                >
                    {t('home.quickFilters.sortByRating')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/masters?sortBy=views&sortOrder=desc"
                    variant="outlined"
                    startIcon={<VisibilityOutlinedIcon sx={{ color: 'text.secondary' }} />}
                    sx={filterButtonSx(theme)}
                >
                    {t('home.quickFilters.sortByViews')}
                </Button>
            </Stack>
        </Box>
    );
};
