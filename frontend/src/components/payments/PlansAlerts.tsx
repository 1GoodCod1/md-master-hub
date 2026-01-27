import { Alert, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { TariffPlan } from '@/features/auth/plan';
import { Sparkles } from 'lucide-react';

interface PlansAlertsProps {
    isAuthed: boolean;
    effectivePlan: TariffPlan;
    tariffExpiresAt: Date | null;
    isExpired: boolean;
    pendingUpgrade: any;
    confirmLoading: boolean;
    cancelLoading: boolean;
    onConfirmUpgrade: () => void;
    onCancelUpgrade: () => void;
    lifetimePremium?: boolean;
}

export const PlansAlerts = ({
    isAuthed,
    effectivePlan,
    tariffExpiresAt,
    isExpired,
    pendingUpgrade,
    confirmLoading,
    cancelLoading,
    onConfirmUpgrade,
    onCancelUpgrade,
    lifetimePremium = false,
}: PlansAlertsProps) => {
    const { t } = useTranslation();

    if (!isAuthed) return null;

    return (
        <Stack spacing={2}>
            {lifetimePremium && (
                <Alert 
                    severity="success" 
                    sx={{ 
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        '& .MuiAlert-icon': {
                            color: 'white',
                        }
                    }}
                    icon={<Sparkles size={24} />}
                >
                    <Typography variant="body2" fontWeight="bold">
                        {t('plans.lifetimePremium', 'Вы один из первых 50 мастеров! У вас PREMIUM-аккаунт навсегда! 🎉')}
                    </Typography>
                </Alert>
            )}

            {pendingUpgrade && (
                <Alert severity="warning" sx={{ borderRadius: 2 }}>
                    <Stack spacing={2}>
                        <Typography variant="body2">
                            <strong>{t('plans.pendingUpgradeTitle', 'Pending Upgrade')}:</strong> {t('plans.pendingUpgradeMessage', 'You have a pending upgrade to {{tariff}}. Please confirm within {{hours}} hours.', {
                                tariff: pendingUpgrade.to,
                                hours: Math.ceil(pendingUpgrade.hoursRemaining || 0)
                            })}
                        </Typography>
                        <Stack direction="row" spacing={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                disabled={confirmLoading}
                                onClick={onConfirmUpgrade}
                            >
                                {t('plans.confirmUpgrade', 'Confirm & Pay')}
                            </Button>
                            <Button
                                variant="outlined"
                                size="small"
                                disabled={cancelLoading}
                                onClick={onCancelUpgrade}
                            >
                                {t('plans.cancelUpgrade', 'Cancel')}
                            </Button>
                        </Stack>
                    </Stack>
                </Alert>
            )}

            {effectivePlan !== 'BASIC' && tariffExpiresAt && !isExpired && !pendingUpgrade && !lifetimePremium && (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    <Typography variant="body2">
                        <strong>{t('plans.currentPlan', 'Current Plan')}:</strong> {t(`plans.${effectivePlan.toLowerCase()}.name`)}
                        <br />
                        <strong>{t('plans.expiresAt', 'Expires')}:</strong> {tariffExpiresAt.toLocaleDateString()}
                    </Typography>
                </Alert>
            )}

            {isExpired && effectivePlan === 'BASIC' && (
                <Alert severity="warning" sx={{ borderRadius: 2 }}>
                    <Typography variant="body2">
                        {t('plans.tariffExpired', 'Your tariff has expired. Upgrade to continue using premium features.')}
                    </Typography>
                </Alert>
            )}
        </Stack>
    );
};
