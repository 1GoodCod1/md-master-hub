import { useTranslation } from 'react-i18next';
import { Box, Chip, Divider, Grid, Stack, Typography, useTheme } from '@mui/material';
import { SectionCard } from '@/components/ui/SectionCard';

interface MasterDetailsInfoProps {
    description: string;
    isVerified: boolean;
    tariff?: string;
    isVip?: boolean;
    /** Показывать контакты (телефон, email). На публичной странице — false; в кабинете клиента в лиде — true */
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
    const isDark = theme.palette.mode === 'dark';

    return (
        <SectionCard title={t('masterDetails.about')} subtitle={t('masterDetails.aboutSubtitle')}>
            <Stack spacing={1}>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    {isVerified ? (
                        <Chip
                            label={t('masters.verified')}
                            size="small"
                            sx={{
                                bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                                color: '#fff',
                                fontWeight: 600,
                                boxShadow: isDark
                                    ? '0 2px 4px rgba(255, 138, 80, 0.3)'
                                    : '0 2px 4px rgba(74, 144, 226, 0.3)',
                            }}
                        />
                    ) : (
                        <Chip
                            label={t('masters.notVerified')}
                            size="small"
                            sx={{
                                bgcolor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
                                color: 'text.secondary',
                            }}
                        />
                    )}
                    {tariff && (
                        <Chip
                            label={t('masterDetails.tariffLabel', { name: tariff })}
                            size="small"
                            sx={{
                                bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.15)',
                                color: isDark ? '#ff8a50' : '#4A90E2',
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

                <Typography color="text.secondary">{description || t('masterDetails.noDescription')}</Typography>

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
                                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                                        border: '1px solid',
                                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        {t('masterDetails.phone')}
                                    </Typography>
                                    {phone ? (
                                        <Typography sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>{phone}</Typography>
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
                                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                                        border: '1px solid',
                                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        {t('masterDetails.email')}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>{email || '—'}</Typography>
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
                                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                                    border: '1px solid',
                                    borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                                }}
                            >
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    {t('masterDetails.experience')}
                                </Typography>
                                <Typography sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>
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
