import { useTranslation } from 'react-i18next';
import { Box, Chip, Divider, Grid, Stack, Typography, useTheme } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { SectionCard } from '@/components/ui/SectionCard';

interface MasterDetailsInfoProps {
    description: string;
    isVerified: boolean;
    tariff?: string;
    isVip?: boolean;
    showContactInfo?: boolean;
    phone?: string;
    email?: string;
    experienceYears?: number;
}

export const MasterDetailsInfo = ({
    description,
    isVerified,
    tariff,
    isVip,
    showContactInfo = false,
    phone,
    email,
    experienceYears,
}: MasterDetailsInfoProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const accent = theme.palette.primary.main;

    return (
        <SectionCard
            title={t('masterDetails.about')}
            subtitle={t('masterDetails.aboutSubtitle')}
            icon={<PersonOutlineIcon sx={{ fontSize: 20 }} />}
        >
            <Stack spacing={1}>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    {isVerified ? (
                        <Chip
                            label={t('masters.verified')}
                            size="small"
                            sx={{
                                bgcolor: accent,
                                color: '#fff',
                                fontWeight: 600,
                            }}
                        />
                    ) : (
                        <Chip
                            label={t('masters.notVerified')}
                            size="small"
                            sx={{
                                bgcolor: 'action.hover',
                                color: 'text.secondary',
                            }}
                        />
                    )}
                    {tariff && (
                        <Chip
                            label={t('masterDetails.tariffLabel', { name: tariff })}
                            size="small"
                            sx={{
                                bgcolor: 'rgba(13, 148, 136, 0.12)',
                                color: accent,
                                fontWeight: 500,
                            }}
                        />
                    )}
                    {isVip && (
                        <Chip
                            label={t('masters.vip')}
                            size="small"
                            sx={{
                                bgcolor: '#DC143C',
                                color: '#fff',
                                fontWeight: 600,
                                boxShadow: '0 2px 4px rgba(220, 20, 60, 0.3)',
                            }}
                        />
                    )}
                </Stack>

                <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {description || t('masterDetails.noDescription')}
                </Typography>

                {!showContactInfo && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', mt: 0.5 }}>
                        {t('masterDetails.contactAfterLead')}
                    </Typography>
                )}

                {showContactInfo && (
                    <>
                        <Divider sx={{ my: 1.5 }} />
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6} md={4}>
                                <Box
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        bgcolor: 'rgba(13, 148, 136, 0.06)',
                                        border: '1px solid',
                                        borderColor: 'rgba(13, 148, 136, 0.2)',
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        {t('masterDetails.phone')}
                                    </Typography>
                                    {phone ? (
                                        <Typography sx={{ fontWeight: 600, color: accent }}>{phone}</Typography>
                                    ) : (
                                        <Typography sx={{ color: 'text.secondary' }}>—</Typography>
                                    )}
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Box
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        bgcolor: 'rgba(13, 148, 136, 0.06)',
                                        border: '1px solid',
                                        borderColor: 'rgba(13, 148, 136, 0.2)',
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        {t('masterDetails.email')}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, color: accent }}>{email || '—'}</Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </>
                )}

                {experienceYears !== undefined && experienceYears !== null && (
                    <>
                        <Divider sx={{ my: 1.5 }} />
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6} md={4}>
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 1.5,
                                    bgcolor: 'rgba(13, 148, 136, 0.06)',
                                    border: '1px solid',
                                    borderColor: 'rgba(13, 148, 136, 0.2)',
                                }}
                            >
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    {t('masterDetails.experience')}
                                </Typography>
                                <Typography sx={{ fontWeight: 600, color: accent }}>
                                    {experienceYears} {experienceYears === 1 ? t('masterDetails.experienceYear') : t('masterDetails.experienceYears')}
                                </Typography>
                            </Box>
                        </Grid>
                        </Grid>
                    </>
                )}
            </Stack>
        </SectionCard>
    );
};
