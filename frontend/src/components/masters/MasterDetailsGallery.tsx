import { useTranslation } from 'react-i18next';
import { Box, Card, Grid, Typography } from '@mui/material';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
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

    return (
        <SectionCard
            title={t('masterDetails.gallery')}
            subtitle={t('masterDetails.gallerySubtitle', { count: photos.length })}
            icon={<PhotoLibraryIcon sx={{ fontSize: 20 }} />}
        >
            {isLoading ? (
                <Typography color="text.secondary">{t('masterDetails.loadingPhotos')}</Typography>
            ) : isError ? (
                <ErrorState error={error} onRetry={onRetry} />
            ) : !photos.length ? (
                <Box
                    sx={{
                        height: 200,
                        borderRadius: 2,
                        bgcolor: 'action.hover',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px dashed',
                        borderColor: 'divider',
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
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        bgcolor: 'background.paper',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        transition: 'all 0.25s ease',
                                        '&:hover': {
                                            boxShadow: '0 8px 24px rgba(13, 148, 136, 0.12)',
                                            transform: 'translateY(-3px)',
                                            borderColor: 'rgba(13, 148, 136, 0.25)',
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
