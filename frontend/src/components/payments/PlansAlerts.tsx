import { Alert, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { TariffPlan } from '@/features/auth/plan';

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
}: PlansAlertsProps) => {
    const { t } = useTranslation();

    if (!isAuthed) return null;

    return (
        <Stack spacing={2}>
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

            {effectivePlan !== 'BASIC' && tariffExpiresAt && !isExpired && !pendingUpgrade && (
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
