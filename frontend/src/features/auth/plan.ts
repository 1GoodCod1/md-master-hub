export type TariffPlan = 'BASIC' | 'VIP' | 'PREMIUM';
export type PaidTariff = Exclude<TariffPlan, 'BASIC'>; // 'VIP' | 'PREMIUM'

export const PLAN_RANK: Record<TariffPlan, number> = {
  BASIC: 1,
  VIP: 2,
  PREMIUM: 3,
};

export function isPlan(x: unknown): x is TariffPlan {
  return x === 'BASIC' || x === 'VIP' || x === 'PREMIUM';
}

export function hasMinPlan(current: TariffPlan, min: TariffPlan): boolean {
  return PLAN_RANK[current] >= PLAN_RANK[min];
}

export function effectivePlanFromMasterProfile(mp: any): TariffPlan {
  const raw = mp?.tariffType ?? mp?.plan ?? mp?.tariff ?? 'BASIC';
  const plan: TariffPlan = isPlan(raw) ? raw : 'BASIC';

  if (plan === 'BASIC') return 'BASIC';

  const expRaw = mp?.tariffExpiresAt ?? mp?.planExpiresAt ?? null;
  const exp = expRaw ? new Date(expRaw) : null;

  if (!exp) return 'BASIC';
  if (Number.isNaN(exp.getTime())) return 'BASIC';
  if (exp.getTime() <= Date.now()) return 'BASIC';

  return plan;
}

export function effectivePlanFromMe(me: any): TariffPlan | null {
  if (!me) return null;
  const mp = me?.masterProfile ?? me?.master ?? null;
  if (!mp) return 'BASIC';
  return effectivePlanFromMasterProfile(mp);
}

export const PHOTO_LIMIT_BY_PLAN: Record<TariffPlan, number> = {
  BASIC: 5,
  VIP: 10,
  PREMIUM: 15,
};

export function maxPhotosForPlan(plan: TariffPlan): number {
  return PHOTO_LIMIT_BY_PLAN[plan];
}