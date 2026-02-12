import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useMastersMyProfileQuery, useMastersMyTariffQuery } from '@/features/masters/mastersApi';
import {
  usePaymentsCancelPendingUpgradeMutation,
  usePaymentsCancelTariffAtPeriodEndMutation,
} from '@/features/payments/paymentsApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectRole } from '@/features/auth/selectors';
import { PaidTariff, TariffPlan, effectivePlanFromMasterProfile } from '@/features/auth/plan';
import { useGetActiveTariffsQuery } from '@/features/tariffs/tariffsApi';
import { plans, type PlanUI } from '@/types/plans';

export function usePlansLogic() {
    const { t } = useTranslation();
    const nav = useNavigate();
    const isAuthed = useAppSelector(selectIsAuthed);
    const role = useAppSelector(selectRole);

    const [cancelPendingUpgrade, cancelState] = usePaymentsCancelPendingUpgradeMutation();
    const [cancelTariffAtPeriodEnd, cancelAtPeriodEndState] =
      usePaymentsCancelTariffAtPeriodEndMutation();

    const isClient = isAuthed && role === 'CLIENT';
    const isMaster = isAuthed && role === 'MASTER';

    const myProfile = useMastersMyProfileQuery(undefined, { skip: !isMaster });
    const myTariff = useMastersMyTariffQuery(undefined, { skip: !isMaster });
    const { data: tariffsData, isLoading: tariffsLoading } = useGetActiveTariffsQuery();

    const myMasterId: string | null =
        (myProfile.data as any)?.data?.id ??
        (myProfile.data as any)?.id ??
        (myProfile.data as any)?.master?.id ?? null;

    const tariffData = myTariff.data as any;
    const rawTariff = tariffData?.data ?? tariffData;
    const tariffExpiresAt = rawTariff?.tariffExpiresAt ? new Date(rawTariff.tariffExpiresAt) : null;
    const isExpired = rawTariff?.isExpired ?? (tariffExpiresAt ? tariffExpiresAt.getTime() <= Date.now() : false);
    const pendingUpgrade = rawTariff?.pendingUpgrade;
    const lifetimePremium = rawTariff?.lifetimePremium ?? false;
    const cancelAtPeriodEnd = rawTariff?.tariffCancelAtPeriodEnd ?? false;

    const effectivePlan: TariffPlan = isAuthed && myProfile.data
        ? effectivePlanFromMasterProfile((myProfile.data as any)?.data ?? (myProfile.data as any)?.master ?? myProfile.data)
        : 'BASIC';

    const canUpgradeFromVip = effectivePlan === 'VIP' && (
        !tariffExpiresAt ||
        isExpired ||
        (tariffExpiresAt.getTime() - Date.now()) <= 2 * 24 * 60 * 60 * 1000
    );

    const onBuy = (tariffType: PaidTariff) => {
        if (!isAuthed) {
            nav('/register');
            return;
        }
        if (!myMasterId) {
            toast.error(t('plans.profileNotLoaded'));
            return;
        }
        nav(`/plans/checkout?plan=${tariffType}`);
    };

    const onConfirmPendingUpgrade = () => {
        const plan = pendingUpgrade?.to ? `&plan=${encodeURIComponent(pendingUpgrade.to)}` : '';
        nav(`/plans/checkout?pending=1${plan}`);
    };

    const onCancelPendingUpgrade = async () => {
        try {
            await cancelPendingUpgrade().unwrap();
            toast.success(t('plans.upgradeCancelled'));
            myTariff.refetch();
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || t('plans.cancelFailed'));
        }
    };

    const onCancelTariffAtPeriodEnd = async () => {
        try {
            await cancelTariffAtPeriodEnd().unwrap();
            toast.success(t('plans.cancelAtPeriodEndSuccess'));
            myTariff.refetch();
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || t('plans.cancelFailed'));
        }
    };

    const dbPlans = useMemo((): PlanUI[] => {
        const tariffsArray = Array.isArray(tariffsData) ? tariffsData : (tariffsData as any)?.data || [];
        if (!tariffsArray || tariffsArray.length === 0) return [...plans];

        const tariffPlans = tariffsArray.map((tariff: any) => {
            const staticPlan = plans.find((p: any) => p.name === tariff.type);
            return {
                name: tariff.type as 'BASIC' | 'VIP' | 'PREMIUM',
                price: tariff.price,
                description: tariff.description || staticPlan?.description || '',
                features: Array.isArray(tariff.features) ? tariff.features : [],
                highlight: tariff.type === 'VIP',
                tariffType: tariff.type === 'BASIC' ? null : tariff.type as PaidTariff,
                icon: staticPlan?.icon || null,
            };
        });

        const hasBasic = tariffPlans.some((p: any) => p.name === 'BASIC');
        if (!hasBasic) {
            const basicPlan = plans.find((p: any) => p.name === 'BASIC') || {
                name: 'BASIC' as const,
                price: '0 MDL',
                description: 'Start and receive first leads',
                features: ['Public profile', 'Up to 5 photos', 'Receive leads', 'Reviews'],
                highlight: false,
                tariffType: null,
                icon: null,
            };
            tariffPlans.push(basicPlan);
        }

        return tariffPlans.sort((a: any, b: any) => {
            const order: Record<string, number> = { BASIC: 0, VIP: 1, PREMIUM: 2 };
            return (order[a.name] || 0) - (order[b.name] || 0);
        });
    }, [tariffsData]);

    const plansToShow = isMaster
        ? dbPlans.filter((p) => {
            if (p.name === effectivePlan) return true;
            if (effectivePlan === 'BASIC' && (p.name === 'VIP' || p.name === 'PREMIUM')) return true;
            if (effectivePlan === 'VIP' && p.name === 'PREMIUM' && canUpgradeFromVip) return true;
            return false;
        })
        : dbPlans;

    return {
        isAuthed,
        isClient,
        isMaster,
        effectivePlan,
        tariffExpiresAt,
        isExpired,
        pendingUpgrade,
        lifetimePremium,
        plansToShow,
        isLoading: (isMaster && myProfile.isLoading) || tariffsLoading,
        checkoutLoading: false,
        confirmLoading: false,
        cancelLoading: cancelState.isLoading,
        cancelAtPeriodEnd,
        cancelAtPeriodEndLoading: cancelAtPeriodEndState.isLoading,
        onCancelTariffAtPeriodEnd,
        onBuy,
        onConfirmPendingUpgrade,
        onCancelPendingUpgrade,
    };
}
