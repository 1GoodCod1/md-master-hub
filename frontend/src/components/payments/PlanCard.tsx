import { Button, Chip, Divider, Paper, Stack, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import UpgradeIcon from '@mui/icons-material/Upgrade';
import { PlanUI } from '@/types/plans';
import { PaidTariff, TariffPlan } from '@/features/auth/plan';

interface PlanCardProps {
    plan: PlanUI;
    isAuthed: boolean;
    isMaster: boolean;
    effectivePlan: TariffPlan;
    isUpgradeOption: boolean;
    checkoutLoading: boolean;
    onBuy: (type: PaidTariff) => void;
}

export const PlanCard = ({
    plan,
    isAuthed,
    isMaster,
    effectivePlan,
    isUpgradeOption,
    checkoutLoading,
    onBuy,
}: PlanCardProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const isCurrentPlan = isAuthed && plan.name === effectivePlan;
    const isPaid = plan.tariffType !== null && (plan.tariffType === 'VIP' || plan.tariffType === 'PREMIUM');

    const features = plan.features && plan.features.length > 0
        ? plan.features
        : Object.values(t(`plans.${plan.name.toLowerCase()}.features`, { returnObjects: true }) as Record<string, string> || {});

    return (
        <Paper
            variant="outlined"
            sx={{
                p: 3,
                height: '100%',
                borderRadius: 4,
                position: 'relative',
                borderColor: isCurrentPlan
                    ? 'primary.main'
                    : plan.highlight && !isAuthed
                        ? 'warning.main'
                        : 'divider',
                boxShadow: isCurrentPlan ? 6 : plan.highlight && !isAuthed ? 6 : 0,
                borderWidth: isCurrentPlan ? 2 : 1,
            }}
        >
            {isCurrentPlan && (
                <Chip
                    color="primary"
                    label={t('plans.current', 'Current')}
                    sx={{ position: 'absolute', top: 16, right: 16 }}
                />
            )}
            {plan.highlight && !isAuthed && (
                <Chip
                    color="warning"
                    label={t('plans.mostPopular', 'Most Popular')}
                    sx={{ position: 'absolute', top: 16, right: 16 }}
                />
            )}

            <Stack spacing={2}>
                <Stack direction="row" spacing={1} alignItems="center">
                    {plan.icon ? plan.icon : null}
                    <Typography variant="h6" fontWeight={800}>
                        {t(`plans.${plan.name.toLowerCase()}.name`)}
                    </Typography>
                </Stack>

                <Typography variant="h5" fontWeight={900}>
                    {plan.price}
                </Typography>

                <Typography color="text.secondary">
                    {plan.description || t(`plans.${plan.name.toLowerCase()}.description`)}
                </Typography>

                <Divider />

                <Stack spacing={1}>
                    {features.map((f: string, idx: number) => (
                        <Stack key={idx} direction="row" spacing={1} alignItems="center">
                            <CheckCircleIcon fontSize="small" color="success" />
                            <Typography variant="body2">{f}</Typography>
                        </Stack>
                    ))}
                </Stack>

                {isCurrentPlan ? (
                    <Button variant="outlined" disabled fullWidth>
                        {t('plans.currentPlan', 'Current Plan')}
                    </Button>
                ) : isUpgradeOption && isPaid && isMaster ? (
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        fullWidth
                        startIcon={<UpgradeIcon />}
                        disabled={checkoutLoading}
                        onClick={() => plan.tariffType && onBuy(plan.tariffType)}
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
                        {t('plans.upgradeTo', 'Upgrade to')} {t(`plans.${plan.name.toLowerCase()}.name`)}
                    </Button>
                ) : isPaid && isMaster ? (
                    <Button
                        variant={plan.highlight ? 'contained' : 'outlined'}
                        color={plan.highlight ? 'warning' : 'primary'}
                        size="large"
                        fullWidth
                        disabled={checkoutLoading}
                        onClick={() => plan.tariffType && onBuy(plan.tariffType)}
                        sx={{
                            fontWeight: 600,
                            boxShadow: plan.highlight ? (isDark
                                ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                                : '0 2px 8px rgba(74, 144, 226, 0.3)') : 'none',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: plan.highlight ? (isDark
                                    ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                                    : '0 4px 12px rgba(74, 144, 226, 0.4)') : 'none',
                            },
                        }}
                    >
                        {t('plans.buy', 'Buy')} {t(`plans.${plan.name.toLowerCase()}.name`)}
                    </Button>
                ) : isPaid && !isMaster ? (
                    <Button
                        component={RouterLink}
                        to="/register"
                        variant={plan.highlight ? 'contained' : 'outlined'}
                        color={plan.highlight ? 'warning' : 'primary'}
                        size="large"
                        fullWidth
                        sx={{
                            fontWeight: 600,
                            boxShadow: plan.highlight ? (isDark
                                ? '0 2px 8px rgba(255, 138, 80, 0.3)'
                                : '0 2px 8px rgba(74, 144, 226, 0.3)') : 'none',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: plan.highlight ? (isDark
                                    ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                                    : '0 4px 12px rgba(74, 144, 226, 0.4)') : 'none',
                            },
                        }}
                    >
                        {t('plans.registerToBuy', { defaultValue: 'Register as Master' })}
                    </Button>
                ) : (
                    <Button variant="outlined" disabled fullWidth>
                        {t('plans.free', 'Free')}
                    </Button>
                )}
            </Stack>
        </Paper>
    );
};
