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
    const accent = theme.palette.primary.main;

    return (
        <PageHeader
            title={title}
            subtitle={subtitle}
            crumbs={[
                { label: t('nav.home'), to: '/' },
                { label: t('nav.masters'), to: '/masters' },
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
                                bgcolor: isFavorite ? 'rgba(220, 20, 60, 0.1)' : 'transparent',
                                '&:hover:not(:disabled)': {
                                    bgcolor: isFavorite
                                        ? 'rgba(220, 20, 60, 0.18)'
                                        : 'rgba(0, 0, 0, 0.04)',
                                    borderColor: isFavorite ? '#B22222' : accent,
                                    ...(favoriteAnimation ? {} : { transform: 'scale(1.1)' }),
                                },
                                transition: favoriteAnimation ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                animation: favoriteAnimation ? 'favoritePulse 0.6s ease-in-out' : 'none',
                                '@keyframes favoritePulse': {
                                    '0%': { transform: 'scale(1)' },
                                    '50%': {
                                        transform: 'scale(1.4)',
                                        boxShadow: '0 0 20px rgba(220, 20, 60, 0.7)',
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
                                    filter: 'drop-shadow(0 0 6px rgba(220, 20, 60, 0.6))',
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
                            borderRadius: 2,
                            boxShadow: '0 2px 12px rgba(13, 148, 136, 0.35)',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 4px 16px rgba(13, 148, 136, 0.45)',
                            },
                        }}
                    >
                        {t('masterDetails.bookAppointment')}
                    </Button>
                    <Button
                        component={RouterLink}
                        to="/masters"
                        variant="outlined"
                        sx={{
                            borderColor: 'divider',
                            color: 'text.primary',
                            borderRadius: 2,
                            '&:hover': {
                                borderColor: accent,
                                bgcolor: 'rgba(13, 148, 136, 0.06)',
                            },
                        }}
                    >
                        {t('common.back')}
                    </Button>
                </Stack>
            }
        />
    );
};
