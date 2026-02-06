import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { CheckCircle, ArrowUpCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PlanUI } from '@/types/plans';
import { PaidTariff, TariffPlan } from '@/features/auth/plan';
import { cn } from '@/lib/utils';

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

  const isCurrentPlan = isAuthed && plan.name === effectivePlan;
  const isPaid =
    plan.tariffType !== null &&
    (plan.tariffType === 'VIP' || plan.tariffType === 'PREMIUM');

  const planKey = plan.name.toLowerCase();
  const priceText =
    t(`plans.${planKey}.price`) !== `plans.${planKey}.price`
      ? t(`plans.${planKey}.price`)
      : plan.price;
  const descriptionText =
    t(`plans.${planKey}.description`) !== `plans.${planKey}.description`
      ? t(`plans.${planKey}.description`)
      : plan.description || '';
  const featuresObj = t(`plans.${planKey}.features`, {
    returnObjects: true,
  }) as Record<string, string> | string;
  const features =
    typeof featuresObj === 'object' &&
    featuresObj !== null &&
    !Array.isArray(featuresObj)
      ? Object.values(featuresObj)
      : plan.features && plan.features.length > 0
        ? plan.features
        : [];

  const cardClassName = cn(
    'relative h-full rounded-2xl border-2 p-6 transition-all',
    isCurrentPlan && 'border-primary shadow-lg',
    plan.highlight && !isAuthed && !isCurrentPlan && 'border-amber-500 shadow-lg',
    !isCurrentPlan && !(plan.highlight && !isAuthed) && 'border-border'
  );

  return (
    <Card className={cardClassName}>
      {isCurrentPlan && (
        <Badge
          variant="default"
          className="absolute right-4 top-4"
        >
          {t('plans.current')}
        </Badge>
      )}
      {plan.highlight && !isAuthed && !isCurrentPlan && (
        <Badge
          className="absolute right-4 top-4 border-amber-500 bg-amber-500 text-white hover:bg-amber-600"
        >
          {t('plans.mostPopular')}
        </Badge>
      )}

      <CardContent className="flex flex-col gap-4 p-0">
        <div className="flex flex-row items-center gap-2">
          {plan.icon ?? null}
          <h3 className="text-lg font-extrabold">
            {t(`plans.${plan.name.toLowerCase()}.name`)}
          </h3>
        </div>

        <p className="text-2xl font-black">{priceText}</p>
        <p className="text-muted-foreground">{descriptionText}</p>

        <Separator />

        <ul className="flex flex-col gap-2">
          {features.map((f: string, idx: number) => (
            <li key={idx} className="flex flex-row items-center gap-2">
              <CheckCircle className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
              <span className="text-sm">{f}</span>
            </li>
          ))}
        </ul>

        <div className="mt-2">
          {isCurrentPlan ? (
            <Button variant="outline" disabled className="w-full">
              {t('plans.currentPlan')}
            </Button>
          ) : isUpgradeOption && isPaid && isMaster ? (
            <Button
              variant="default"
              size="lg"
              className="w-full font-semibold shadow-[0_2px_12px_rgba(13,148,136,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(13,148,136,0.45)]"
              disabled={checkoutLoading}
              onClick={() => plan.tariffType && onBuy(plan.tariffType)}
            >
              <ArrowUpCircle className="h-4 w-4" />
              {t('plans.upgradeTo')} {t(`plans.${plan.name.toLowerCase()}.name`)}
            </Button>
          ) : isPaid && isMaster ? (
            <Button
              variant={plan.highlight ? 'default' : 'outline'}
              size="lg"
              className={cn(
                'w-full font-semibold transition-all hover:-translate-y-0.5',
                plan.highlight &&
                  'shadow-[0_2px_12px_rgba(13,148,136,0.35)] hover:shadow-[0_4px_16px_rgba(13,148,136,0.45)]',
                plan.highlight && 'bg-amber-600 hover:bg-amber-700'
              )}
              disabled={checkoutLoading}
              onClick={() => plan.tariffType && onBuy(plan.tariffType)}
            >
              {t('plans.buy')} {t(`plans.${plan.name.toLowerCase()}.name`)}
            </Button>
          ) : isPaid && !isMaster ? (
            <Button
              asChild
              variant={plan.highlight ? 'default' : 'outline'}
              size="lg"
              className={cn(
                'w-full font-semibold transition-all hover:-translate-y-0.5',
                plan.highlight &&
                  'shadow-[0_2px_12px_rgba(13,148,136,0.35)] hover:shadow-[0_4px_16px_rgba(13,148,136,0.45)]',
                plan.highlight && 'bg-amber-600 hover:bg-amber-700'
              )}
            >
              <RouterLink to="/register">{t('plans.registerToBuy')}</RouterLink>
            </Button>
          ) : (
            <Button variant="outline" disabled className="w-full">
              {t('plans.free')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
