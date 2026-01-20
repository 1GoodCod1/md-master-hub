import { Box, Button, Stack, Typography, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';

interface HeroSectionProps {
    isAuthed: boolean;
}

export const HeroSection = ({ isAuthed }: HeroSectionProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Box sx={{ mb: { xs: 6, md: 10 }, textAlign: 'center' }}>
            <Typography
                variant="h3"
                component="h1"
                sx={{
                    fontWeight: 600,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: { xs: '2rem', md: '2.75rem' },
                    lineHeight: 1.2,
                    letterSpacing: '-0.02em',
                }}
            >
                {t('home.title')}
            </Typography>
            <Typography
                variant="h6"
                sx={{
                    color: 'text.secondary',
                    fontWeight: 400,
                    mb: 4,
                    maxWidth: '600px',
                    mx: 'auto',
                    lineHeight: 1.6,
                }}
            >
                {t('home.subtitle')}
            </Typography>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                justifyContent="center"
                sx={{ mb: 3 }}
            >
                <Button
                    component={RouterLink}
                    to="/masters"
                    variant="contained"
                    size="large"
                    startIcon={<SearchOutlinedIcon />}
                    sx={{
                        px: 4,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontSize: '1rem',
                        fontWeight: 600,
                        boxShadow: isDark
                            ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                            : '0 2px 8px rgba(74, 144, 226, 0.3)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: isDark
                                ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                                : '0 4px 12px rgba(74, 144, 226, 0.4)',
                        },
                    }}
                >
                    {t('home.findMasters')}
                </Button>
                <Button
                    component={RouterLink}
                    to="/plans"
                    variant="outlined"
                    size="large"
                    sx={{
                        borderColor: 'divider',
                        color: 'text.primary',
                        px: 4,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontSize: '1rem',
                        fontWeight: 500,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                        },
                    }}
                >
                    {t('nav.plans')}
                </Button>
            </Stack>
            {!isAuthed && (
                <Stack direction="row" spacing={2} justifyContent="center">
                    <Button
                        component={RouterLink}
                        to="/login"
                        variant="text"
                        sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 400 }}
                    >
                        {t('home.masterLogin')}
                    </Button>
                    <Button
                        component={RouterLink}
                        to="/register"
                        variant="text"
                        sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 400 }}
                    >
                        {t('nav.register')}
                    </Button>
                </Stack>
            )}
        </Box>
    );
};
