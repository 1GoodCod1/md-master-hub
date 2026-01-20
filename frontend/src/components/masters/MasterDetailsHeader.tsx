import { Stack, Button, IconButton, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { PageHeader } from '@/components/ui/PageHeader';

interface MasterDetailsHeaderProps {
    title: string;
    subtitle: string;
    slug: string;
    isFavorite: boolean;
    onToggleFavorite: () => void;
    favoriteLoading: boolean;
    favoriteAnimation: boolean;
    isClient: boolean;
}

export const MasterDetailsHeader = ({
    title,
    subtitle,
    slug,
    isFavorite,
    onToggleFavorite,
    favoriteLoading,
    favoriteAnimation,
    isClient,
}: MasterDetailsHeaderProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <PageHeader
            title={title}
            subtitle={subtitle}
            crumbs={[
                { label: 'Home', to: '/' },
                { label: 'Masters', to: '/masters' },
                { label: title },
            ]}
            actions={
                <Stack direction="row" spacing={1}>
                    {isClient && (
                        <IconButton
                            onClick={onToggleFavorite}
                            disabled={favoriteLoading}
                            sx={{
                                color: isFavorite ? '#DC143C' : 'text.secondary',
                                border: '1px solid',
                                borderColor: isFavorite ? '#DC143C' : 'divider',
                                bgcolor: isFavorite
                                    ? (isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.08)')
                                    : 'transparent',
                                '&:hover:not(:disabled)': {
                                    bgcolor: isFavorite
                                        ? (isDark ? 'rgba(220, 20, 60, 0.25)' : 'rgba(220, 20, 60, 0.15)')
                                        : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
                                    borderColor: isFavorite ? '#B22222' : (isDark ? '#ff8a50' : '#4A90E2'),
                                    ...(favoriteAnimation ? {} : { transform: 'scale(1.1)' }),
                                },
                                transition: favoriteAnimation ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                animation: favoriteAnimation ? 'favoritePulse 0.6s ease-in-out' : 'none',
                                '@keyframes favoritePulse': {
                                    '0%': { transform: 'scale(1)' },
                                    '50%': {
                                        transform: 'scale(1.4)',
                                        boxShadow: isDark
                                            ? '0 0 20px rgba(220, 20, 60, 0.8)'
                                            : '0 0 20px rgba(220, 20, 60, 0.6)',
                                    },
                                    '100%': { transform: 'scale(1.1)' },
                                },
                                '& .MuiSvgIcon-root': {
                                    fontSize: isFavorite ? 28 : 24,
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    transform: favoriteAnimation ? 'rotate(0deg) scale(1.3)' : 'rotate(0deg)',
                                },
                            }}
                        >
                            {isFavorite ? (
                                <FavoriteIcon sx={{
                                    color: '#DC143C',
                                    filter: isDark
                                        ? 'drop-shadow(0 0 8px rgba(220, 20, 60, 0.8))'
                                        : 'drop-shadow(0 0 4px rgba(220, 20, 60, 0.5))',
                                }} />
                            ) : (
                                <FavoriteBorderIcon />
                            )}
                        </IconButton>
                    )}
                    <Button
                        component={RouterLink}
                        to={`/masters/${slug}/book`}
                        variant="contained"
                        startIcon={<CalendarTodayIcon />}
                        sx={{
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
                        {t('masterDetails.bookAppointment', { defaultValue: 'Book Appointment' })}
                    </Button>
                    <Button
                        component={RouterLink}
                        to="/masters"
                        variant="outlined"
                        sx={{
                            borderColor: 'divider',
                            color: 'text.primary',
                            '&:hover': {
                                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                            },
                        }}
                    >
                        {t('common.back', { defaultValue: 'Back' })}
                    </Button>
                </Stack>
            }
        />
    );
};
