import { useTranslation } from 'react-i18next';
import { Box, Grid, Stack, Typography, useTheme, SvgIconProps, Paper, Skeleton } from '@mui/material';
import { MasterCard } from '@/components/ui/MasterCard';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { ErrorState } from '@/components/common/States';

const CARD_MIN_WIDTH = 280;
const CARD_GAP = 1;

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
    /** When true, cards are in a horizontal scroll row (Figma home layout). */
    horizontalScroll?: boolean;
    /** When true, section has white/paper background and padding (Figma Popular Masters). */
    sectionBg?: boolean;
    /** When true, cards show "Popular" badge + profession (Figma popular card). */
    popularBadge?: boolean;
    /** Бейдж раздела в углу карточки: popular / new */
    sectionBadge?: 'popular' | 'new';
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
    horizontalScroll = false,
    sectionBg = false,
    popularBadge = false,
    sectionBadge,
}: MastersGridSectionProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const defaultIconBg = theme.palette.primary.main;
    const popularIconBg = '#ff6b00';  // Яркий оранжевый
    const newIconBg = '#1976d2';      // Яркий синий
    const effectiveIconBg = iconBgColor ?? (sectionBadge === 'popular' ? popularIconBg : sectionBadge === 'new' ? newIconBg : defaultIconBg);
    const list = masters.slice(0, horizontalScroll ? 12 : 4);

    if (horizontalScroll) {
        const content = (
            <>
                <Box sx={{ mb: 1.5 }}>
                    <Stack direction="row" alignItems="flex-start" spacing={1.5}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                bgcolor: effectiveIconBg,
                                color: 'background.paper',
                                boxShadow: 1,
                                flexShrink: 0,
                            }}
                        >
                            <Icon sx={{ fontSize: 20 }} />
                        </Box>
                        <Box>
                            <Typography variant="h4" sx={{ fontWeight: 400, color: 'text.primary', fontSize: { xs: '1.5rem', md: '1.5rem' } }}>
                                {title}
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 400, fontSize: '0.9375rem', mt: 0.25 }}>
                                {subtitle}
                            </Typography>
                        </Box>
                    </Stack>
                </Box>
                {isLoading ? (
                    <Box sx={{ display: 'flex', gap: CARD_GAP, overflowX: 'auto', pb: 1, mx: -1, px: 1 }}>
                        {[1, 2, 3, 4].map((i) => (
                            <Paper key={i} variant="outlined" sx={{ flexShrink: 0, width: CARD_MIN_WIDTH, p: 2, borderRadius: 2 }}>
                                <Skeleton variant="circular" width={56} height={56} sx={{ mb: 1.5 }} />
                                <Skeleton variant="text" height={24} width="70%" />
                                <Skeleton variant="text" height={20} width="50%" sx={{ mt: 0.5 }} />
                                <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Skeleton key={s} variant="rounded" width={14} height={14} />
                                    ))}
                                </Box>
                            </Paper>
                        ))}
                    </Box>
                ) : isError ? (
                    <ErrorState error={error as any} onRetry={onRetry} />
                ) : (
                    <Box
                        sx={{
                            display: 'flex',
                            gap: CARD_GAP,
                            overflowX: 'auto',
                            overflowY: 'hidden',
                            pb: 1,
                            mx: -1,
                            px: 1,
                            '&::-webkit-scrollbar': { height: 8 },
                            '&::-webkit-scrollbar-thumb': { borderRadius: 4, bgcolor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)' },
                        }}
                    >
                        {list.map((m: any) => (
                            <Box key={m.id} sx={{ flexShrink: 0, width: CARD_MIN_WIDTH, maxWidth: CARD_MIN_WIDTH }}>
                                <MasterCard
                                    master={{
                                        ...m,
                                        displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || t('masterDetails.masterLabel'),
                                    }}
                                    compact
                                    sectionBadge={sectionBadge}
                                />
                            </Box>
                        ))}
                    </Box>
                )}
            </>
        );

        return (
            <Box
                sx={{
                    mb: { xs: 3, md: 4 },
                    ...(sectionBg && {
                        bgcolor: 'transparent',
                        borderRadius: 3,
                        py: { xs: 2, md: 2.5 },
                        px: { xs: 2, sm: 3, md: 4 },
                    }),
                }}
            >
                {content}
            </Box>
        );
    }

    return (
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <Box sx={{ mb: 1.5 }}>
                <Stack direction="row" alignItems="flex-start" spacing={1.5}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            bgcolor: iconBgColor || effectiveIconBg,
                            color: 'background.paper',
                            boxShadow: 1,
                            flexShrink: 0,
                        }}
                    >
                        <Icon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 400,
                                color: 'text.primary',
                                fontSize: { xs: '1.5rem', md: '1.5rem' },
                            }}
                        >
                            {title}
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{
                                color: 'text.secondary',
                                fontWeight: 400,
                                fontSize: '0.9375rem',
                                mt: 0.25,
                            }}
                        >
                            {subtitle}
                        </Typography>
                    </Box>
                </Stack>
            </Box>
            {isLoading ? (
                <CardsSkeleton count={4} />
            ) : isError ? (
                <ErrorState error={error as any} onRetry={onRetry} />
            ) : (
                <Grid container spacing={3}>
                    {list.map((m: any) => (
                        <Grid key={m.id} item xs={12} sm={6} md={3}>
                            <MasterCard
                                master={{
                                    ...m,
                                    displayName: `${m?.firstName || ''} ${m?.lastName || ''}`.trim() || t('masterDetails.masterLabel'),
                                }}
                                compact
                                sectionBadge={sectionBadge}
                            />
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
};
