import { useTranslation } from 'react-i18next';
import { Box, Card, Grid, Typography, useTheme } from '@mui/material';
import { SectionCard } from '@/components/ui/SectionCard';
import { LazyImage } from '@/components/ui/LazyImage';
import { ErrorState } from '@/components/common/States';
import { mediaUrl } from '@/utils/media';

interface MasterDetailsGalleryProps {
    photos: any[];
    isLoading: boolean;
    isError: boolean;
    error: any;
    onRetry: () => void;
}

export const MasterDetailsGallery = ({
    photos,
    isLoading,
    isError,
    error,
    onRetry,
}: MasterDetailsGalleryProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <SectionCard
            title={t('masterDetails.gallery')}
            subtitle={t('masterDetails.gallerySubtitle', { count: photos.length })}
        >
            {isLoading ? (
                <Typography color="text.secondary">{t('masterDetails.loadingPhotos')}</Typography>
            ) : isError ? (
                <ErrorState error={error} onRetry={onRetry} />
            ) : !photos.length ? (
                <Box
                    sx={{
                        height: 220,
                        borderRadius: 2,
                        bgcolor: 'action.hover',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0.8,
                    }}
                >
                    <Typography color="text.secondary">{t('masterDetails.noPhotosYet')}</Typography>
                </Box>
            ) : (
                <Grid container spacing={2}>
                    {photos.map((f: any) => {
                        const src = mediaUrl(f.path ?? f.url);
                        return (
                            <Grid item xs={12} sm={6} md={4} key={f.id}>
                                <Card
                                    variant="outlined"
                                    sx={{
                                        borderRadius: 1,
                                        overflow: 'hidden',
                                        bgcolor: 'background.paper',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
                                        transition: 'all 0.25s ease',
                                        '&:hover': {
                                            boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 4px 12px rgba(0, 0, 0, 0.1)',
                                            transform: 'translateY(-2px)',
                                        },
                                    }}
                                >
                                    <LazyImage
                                        src={src}
                                        alt={f.filename ?? 'photo'}
                                        objectFit="cover"
                                        skeletonHeight={180}
                                        style={{ cursor: 'pointer', height: 180 }}
                                        onClick={() => window.open(src, '_blank')}
                                    />
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            )}
        </SectionCard>
    );
};
