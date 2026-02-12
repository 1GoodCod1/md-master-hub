import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { TariffPlan } from '@/features/auth/plan';
import { formatDateShort, getLocaleFromLanguage } from '@/utils/date';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface PlansAlertsProps {
  isAuthed: boolean;
  effectivePlan: TariffPlan;
  tariffExpiresAt: Date | null;
  isExpired: boolean;
  pendingUpgrade: { to: string; hoursRemaining?: number } | null;
  confirmLoading: boolean;
  cancelLoading: boolean;
  onConfirmUpgrade: () => void;
  onCancelUpgrade: () => void;
  lifetimePremium?: boolean;
  cancelAtPeriodEnd?: boolean;
  cancelAtPeriodEndLoading?: boolean;
  onCancelTariffAtPeriodEnd?: () => void;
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
  cancelAtPeriodEnd = false,
  cancelAtPeriodEndLoading = false,
  onCancelTariffAtPeriodEnd,
}: PlansAlertsProps) => {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);

  if (!isAuthed) return null;

  return (
    <div className="flex flex-col gap-4">
      {lifetimePremium && (
        <Alert
          className="rounded-lg border-0 bg-gradient-to-br from-violet-500 to-purple-700 text-white [&>svg]:text-white"
        >
          <Sparkles className="h-5 w-5" />
          <AlertDescription>
            <span className="font-bold">{t('plans.lifetimePremium')}</span>
          </AlertDescription>
        </Alert>
      )}

      {pendingUpgrade && (
        <Alert className="rounded-lg border-[#f5f4eb] dark:border-amber-500/40 bg-amber-50/80 dark:bg-amber-900/20 text-foreground dark:text-slate-100">
          <AlertDescription className="flex flex-col gap-3">
            <span className="text-sm">
              <strong>{t('plans.pendingUpgradeTitle')}:</strong>{' '}
              {t('plans.pendingUpgradeMessage', {
                tariff: pendingUpgrade.to,
                hours: Math.ceil(pendingUpgrade.hoursRemaining ?? 0),
              })}
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="default"
                size="sm"
                disabled={confirmLoading}
                onClick={onConfirmUpgrade}
              >
                {t('plans.confirmUpgrade')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={cancelLoading}
                onClick={onCancelUpgrade}
              >
                {t('plans.cancelUpgrade')}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {effectivePlan !== 'BASIC' &&
        tariffExpiresAt &&
        !isExpired &&
        !pendingUpgrade &&
        !lifetimePremium && (
          <Alert className="rounded-lg border-[#f5f4eb] dark:border-primary/40 bg-primary/5 dark:bg-primary/10 text-foreground dark:text-slate-100">
            <AlertDescription className="text-sm flex flex-col gap-3">
              <span>
                <strong>{t('plans.currentPlan')}:</strong>{' '}
                {t(`plans.${effectivePlan.toLowerCase()}.name`)}
                <br />
                <strong>{t('plans.expiresAt')}:</strong>{' '}
                {formatDateShort(tariffExpiresAt, locale)}
                {cancelAtPeriodEnd && (
                  <>
                    <br />
                    <strong className="text-amber-600 dark:text-amber-400">
                      {t('plans.cancelAtPeriodEndActive')}
                    </strong>
                  </>
                )}
              </span>
              {!cancelAtPeriodEnd && onCancelTariffAtPeriodEnd && (
                <Button
                  variant="outline"
                  size="sm"
                  className="self-start"
                  disabled={cancelAtPeriodEndLoading}
                  onClick={onCancelTariffAtPeriodEnd}
                >
                  {cancelAtPeriodEndLoading
                    ? t('common.loading', 'Загрузка...')
                    : t('plans.cancelAtPeriodEndButton')}
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

      {isExpired && effectivePlan === 'BASIC' && (
        <Alert variant="destructive" className="rounded-lg">
          <AlertDescription className="text-sm">
            {t('plans.tariffExpired')}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
