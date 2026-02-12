import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { selectRole } from '@/features/auth/selectors';
import { usePlansLogic } from '@/hooks/payments/usePlansLogic';
import { LoadingState } from '@/components/common/States';
import { PlanCard } from '@/components/payments/PlanCard';
import { PlansAlerts } from '@/components/payments/PlansAlerts';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function PlansPage() {
  const { t } = useTranslation();
  const role = useAppSelector(selectRole);

  const {
    isAuthed,
    isClient,
    isMaster,
    effectivePlan,
    tariffExpiresAt,
    isExpired,
    pendingUpgrade,
    lifetimePremium,
    plansToShow,
    isLoading,
    checkoutLoading,
    confirmLoading,
    cancelLoading,
    cancelAtPeriodEnd,
    cancelAtPeriodEndLoading,
    onCancelTariffAtPeriodEnd,
    onBuy,
    onConfirmPendingUpgrade,
    onCancelPendingUpgrade,
  } = usePlansLogic();

  if (role === 'ADMIN') {
    return (
      <div className="container max-w-md mx-auto py-8 md:py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-2 border-[#f5f4eb] dark:border-white/[0.08] text-center overflow-hidden">
            <CardContent className="p-8 md:p-10">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl bg-primary text-primary-foreground mb-6">
                <CreditCard className="h-10 w-10" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                {t('plans.adminView.title')}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t('plans.adminView.subtitle')}
              </p>
              <Button asChild size="lg">
                <RouterLink to="/admin/tariffs">{t('plans.adminView.goToAdmin')}</RouterLink>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (isClient) {
    return (
      <div className="container max-w-2xl mx-auto py-8 md:py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-2 border-[#f5f4eb] dark:border-white/[0.08] text-center overflow-hidden">
            <CardContent className="p-8 md:p-10">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl bg-primary text-primary-foreground mb-6">
                <CreditCard className="h-10 w-10" />
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                {t('plans.becomeMaster.title')}
              </h2>
              <p className="text-xl font-semibold text-primary mb-4">
                {t('plans.becomeMaster.comingSoon')}
              </p>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
                {t('plans.becomeMaster.description')}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" asChild>
                  <RouterLink to="/">{t('common.back')}</RouterLink>
                </Button>
                <Button asChild>
                  <RouterLink to="/masters">{t('plans.becomeMaster.browseMasters')}</RouterLink>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingState label={t('plans.loading')} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="container max-w-6xl mx-auto py-6 md:py-8 px-4"
    >
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground dark:text-slate-100">
            {isMaster ? t('plans.myPlan') : t('plans.title')}
          </h1>
          <p className="text-muted-foreground dark:text-slate-400 mt-1">
            {isMaster ? t('plans.myPlanSubtitle') : t('plans.subtitle')}
          </p>
        </div>

        <PlansAlerts
          isAuthed={isAuthed}
          effectivePlan={effectivePlan}
          tariffExpiresAt={tariffExpiresAt}
          isExpired={isExpired}
          pendingUpgrade={pendingUpgrade}
          lifetimePremium={lifetimePremium}
          confirmLoading={confirmLoading}
          cancelLoading={cancelLoading}
          cancelAtPeriodEnd={cancelAtPeriodEnd}
          cancelAtPeriodEndLoading={cancelAtPeriodEndLoading}
          onCancelTariffAtPeriodEnd={onCancelTariffAtPeriodEnd}
          onConfirmUpgrade={onConfirmPendingUpgrade}
          onCancelUpgrade={onCancelPendingUpgrade}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plansToShow.map((p) => {
            const isUpgradeOption = isAuthed && (
              (effectivePlan === 'BASIC' && (p.name === 'VIP' || p.name === 'PREMIUM')) ||
              (effectivePlan === 'VIP' && p.name === 'PREMIUM')
            );

            return (
              <PlanCard
                key={p.name}
                plan={p}
                isAuthed={isAuthed}
                isMaster={isMaster}
                effectivePlan={effectivePlan}
                isUpgradeOption={isUpgradeOption}
                checkoutLoading={checkoutLoading}
                onBuy={onBuy}
              />
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
