import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useMastersMyProfileQuery, useMastersMyTariffQuery } from '@/features/masters/mastersApi';
import {
    usePaymentsCreateCheckoutMutation,
    usePaymentsConfirmPendingUpgradeMutation,
    usePaymentsCancelPendingUpgradeMutation,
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

    const [createCheckout, checkoutState] = usePaymentsCreateCheckoutMutation();
    const [confirmPendingUpgrade, confirmState] = usePaymentsConfirmPendingUpgradeMutation();
    const [cancelPendingUpgrade, cancelState] = usePaymentsCancelPendingUpgradeMutation();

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
    const tariffExpiresAt = tariffData?.tariffExpiresAt ? new Date(tariffData.tariffExpiresAt) : null;
    const isExpired = tariffData?.isExpired ?? (tariffExpiresAt ? tariffExpiresAt.getTime() <= Date.now() : false);
    const pendingUpgrade = tariffData?.pendingUpgrade;
    const lifetimePremium = tariffData?.lifetimePremium ?? false;

    const effectivePlan: TariffPlan = isAuthed && myProfile.data
        ? effectivePlanFromMasterProfile((myProfile.data as any)?.data ?? (myProfile.data as any)?.master ?? myProfile.data)
        : 'BASIC';

    const canUpgradeFromVip = effectivePlan === 'VIP' && (
        !tariffExpiresAt ||
        isExpired ||
        (tariffExpiresAt.getTime() - Date.now()) <= 2 * 24 * 60 * 60 * 1000
    );

    const onBuy = async (tariffType: PaidTariff) => {
        if (!isAuthed) {
            nav('/register');
            return;
        }
        if (!myMasterId) {
            toast.error(t('plans.profileNotLoaded', 'Profile not loaded'));
            return;
        }
        try {
            const res = await createCheckout({ masterId: myMasterId, tariffType }).unwrap();
            if ((res as any)?.pendingUpgrade) {
                toast.success(t('plans.pendingUpgradeCreated', 'Upgrade request created. Please confirm within 12 hours.'));
                myTariff.refetch();
                return;
            }
            const url = (res as any)?.data?.checkoutUrl ?? (res as any)?.checkoutUrl ?? (res as any)?.url;
            if (url) {
                window.location.href = url;
                return;
            }
            toast.error(t('plans.noCheckoutUrl', 'No checkout URL'));
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || t('plans.checkoutFailed', 'Checkout failed'));
        }
    };

    const onConfirmPendingUpgrade = async () => {
        try {
            const res = await confirmPendingUpgrade().unwrap();
            const url = (res as any)?.data?.checkoutUrl ?? (res as any)?.checkoutUrl ?? (res as any)?.url;
            if (url) {
                window.location.href = url;
            } else {
                toast.error(t('plans.noCheckoutUrl', 'No checkout URL'));
            }
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || t('plans.confirmFailed', 'Failed to confirm upgrade'));
        }
    };

    const onCancelPendingUpgrade = async () => {
        try {
            await cancelPendingUpgrade().unwrap();
            toast.success(t('plans.upgradeCancelled', 'Upgrade request cancelled'));
            myTariff.refetch();
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || t('plans.cancelFailed', 'Failed to cancel upgrade'));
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
        checkoutLoading: checkoutState.isLoading,
        confirmLoading: confirmState.isLoading,
        cancelLoading: cancelState.isLoading,
        onBuy,
        onConfirmPendingUpgrade,
        onCancelPendingUpgrade,
    };
}
