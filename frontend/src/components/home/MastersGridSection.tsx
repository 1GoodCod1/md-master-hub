import { useTranslation } from 'react-i18next';
import { Box, Grid, Stack, Typography, useTheme, SvgIconProps } from '@mui/material';
import { MasterCard } from '@/components/ui/MasterCard';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { ErrorState } from '@/components/common/States';

interface MastersGridSectionProps {
    title: string;
    subtitle: string;
    masters: any[];
    isLoading: boolean;
    isError: boolean;
    error: any;
    onRetry: () => void;
    icon: React.ElementType<SvgIconProps>;
    iconBgColor?: string;
}

export const MastersGridSection = ({
    title,
    subtitle,
    masters,
    isLoading,
    isError,
    error,
    onRetry,
    icon: Icon,
    iconBgColor,
}: MastersGridSectionProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const defaultIconBg = isDark ? '#ff8a50' : '#4A90E2';

    return (
        <Box sx={{ mb: { xs: 6, md: 10 } }}>
            <Box sx={{ mb: 4, ml: -1 }}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            bgcolor: iconBgColor || defaultIconBg,
                            color: '#fff',
                            boxShadow: isDark
                                ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                                : '0 2px 8px rgba(74, 144, 226, 0.3)',
                        }}
                    >
                        <Icon sx={{ fontSize: 24 }} />
                    </Box>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 600,
                            color: 'text.primary',
                            fontSize: { xs: '1.5rem', md: '1.75rem' },
                        }}
                    >
                        {title}
                    </Typography>
                </Stack>
                <Typography
                    variant="body1"
                    sx={{
                        color: 'text.secondary',
                        fontWeight: 400,
                        ml: 6,
                    }}
                >
                    {subtitle}
                </Typography>
            </Box>
            {isLoading ? (
                <CardsSkeleton count={4} />
            ) : isError ? (
                <ErrorState error={error as any} onRetry={onRetry} />
            ) : (
                <Grid container spacing={3}>
                    {masters.slice(0, 4).map((m: any) => (
                        <Grid key={m.id} item xs={12} sm={6} md={3}>
                            <MasterCard
                                master={{
                                    ...m,
                                    displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || t('masterDetails.masterLabel'),
                                }}
                                compact
                            />
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
};
