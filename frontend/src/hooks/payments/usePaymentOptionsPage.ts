import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectRole } from '@/features/auth/selectors';
import { useMastersMyProfileQuery } from '@/features/masters/mastersApi';
import {
  usePaymentsCreateCheckoutMutation,
  usePaymentsCreateMiaCheckoutMutation,
  usePaymentsConfirmPendingUpgradeMutation,
} from '@/features/payments/paymentsApi';
import type { PaidTariff } from '@/features/auth/plan';

const VALID_PLANS: PaidTariff[] = ['VIP', 'PREMIUM'];

function getPlanFromSearchParams(searchParams: URLSearchParams): PaidTariff | null {
  const plan = searchParams.get('plan')?.toUpperCase();
  if (plan === 'VIP' || plan === 'PREMIUM') return plan;
  return null;
}

function getIsPendingFromSearchParams(searchParams: URLSearchParams): boolean {
  return searchParams.get('pending') === '1';
}

export function usePaymentOptionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const isMaster = isAuthed && role === 'MASTER';

  const planFromQuery = getPlanFromSearchParams(searchParams);
  const isPendingUpgrade = getIsPendingFromSearchParams(searchParams);

  const myProfile = useMastersMyProfileQuery(undefined, { skip: !isMaster });
  const myMasterId: string | null =
    (myProfile.data as any)?.data?.id ??
    (myProfile.data as any)?.id ??
    (myProfile.data as any)?.master?.id ??
    null;

  const [createCheckout, checkoutCreateState] = usePaymentsCreateCheckoutMutation();
  const [createMiaCheckout, miaCheckoutState] = usePaymentsCreateMiaCheckoutMutation();
  const [confirmPendingUpgrade, confirmState] = usePaymentsConfirmPendingUpgradeMutation();

  const planKey: PaidTariff | null = isPendingUpgrade ? (planFromQuery ?? 'PREMIUM') : planFromQuery;
  const planLabel = planKey ? t(`plans.${planKey.toLowerCase()}.name`) : '';
  const checkoutLoading = checkoutCreateState.isLoading || confirmState.isLoading;
  const miaLoading = miaCheckoutState.isLoading;

  useEffect(() => {
    if (!isAuthed) {
      navigate('/login', { replace: true });
      return;
    }
    if (!isMaster) {
      navigate('/plans', { replace: true });
      return;
    }
    if (!isPendingUpgrade && !planFromQuery) {
      navigate('/plans', { replace: true });
    }
  }, [isAuthed, isMaster, isPendingUpgrade, planFromQuery, navigate]);

  const onPayWithStripe = async () => {
    if (isPendingUpgrade) {
      try {
        const res = await confirmPendingUpgrade().unwrap();
        const url =
          (res as any)?.data?.checkoutUrl ??
          (res as any)?.data?.url ??
          (res as any)?.checkoutUrl ??
          (res as any)?.url;
        if (url) {
          window.location.href = url;
          return;
        }
        toast.error(t('plans.noCheckoutUrl'));
      } catch (e: any) {
        toast.error(e?.data?.message || e?.message || t('plans.confirmFailed'));
      }
      return;
    }

    if (!myMasterId || !planKey) {
      toast.error(t('plans.profileNotLoaded'));
      return;
    }
    try {
      const res = await createCheckout({ masterId: myMasterId, tariffType: planKey }).unwrap();
      if ((res as any)?.data?.pendingUpgrade ?? (res as any)?.pendingUpgrade) {
        toast.success(t('plans.pendingUpgradeCreated'));
        myProfile.refetch();
        navigate('/plans', { replace: true });
        return;
      }
      const url =
        (res as any)?.data?.checkoutUrl ??
        (res as any)?.data?.url ??
        (res as any)?.checkoutUrl ??
        (res as any)?.url;
      if (url) {
        window.location.href = url;
        return;
      }
      toast.error(t('plans.noCheckoutUrl'));
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('plans.checkoutFailed'));
    }
  };

  const onPayWithMia = async (): Promise<{ qrUrl: string; paymentId: string } | null> => {
    if (isPendingUpgrade) return null;
    if (!myMasterId || !planKey) {
      toast.error(t('plans.profileNotLoaded'));
      return null;
    }
    try {
      const res = await createMiaCheckout({
        masterId: myMasterId,
        tariffType: planKey,
      }).unwrap();
      const raw = (res as any)?.data ?? res;
      const qrUrl = raw?.qrUrl;
      const paymentId = raw?.paymentId ?? raw?.orderId;
      if (qrUrl) return { qrUrl, paymentId: paymentId ?? '' };
      toast.error(t('plans.noCheckoutUrl'));
      return null;
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('plans.checkoutFailed'));
      return null;
    }
  };

  return {
    planKey,
    planLabel,
    planPrice: planKey ? t(`plans.${planKey.toLowerCase()}.price`) : '',
    isPendingUpgrade,
    onPayWithStripe,
    onPayWithMia,
    checkoutLoading,
    miaLoading,
    isReady: isMaster && (isPendingUpgrade || (planFromQuery && VALID_PLANS.includes(planFromQuery))),
    isLoadingProfile: isMaster && myProfile.isLoading,
  };
}
