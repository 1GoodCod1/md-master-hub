import { TariffPlan } from './plan';

export type Capabilities = {
  maxPhotos: number;
  showPhonePublic: boolean;
  analytics: boolean;
  featuredHomepage: boolean;
  priorityInSearch: boolean;
  messengerButtons: boolean;
};

export const CAPS_BY_PLAN: Record<TariffPlan, Capabilities> = {
  BASIC: {
    maxPhotos: 5,
    showPhonePublic: false,
    analytics: false,
    featuredHomepage: false,
    priorityInSearch: false,
    messengerButtons: false,
  },
  VIP: {
    maxPhotos: 10,
    showPhonePublic: true,
    analytics: true,
    featuredHomepage: false,
    priorityInSearch: true,
    messengerButtons: false,
  },
  PREMIUM: {
    maxPhotos: 15,
    showPhonePublic: true,
    analytics: true,
    featuredHomepage: true,
    priorityInSearch: true,
    messengerButtons: true,
  },
};

export function caps(plan: TariffPlan): Capabilities {
  return CAPS_BY_PLAN[plan];
}
