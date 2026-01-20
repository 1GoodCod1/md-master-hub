import type React from 'react';
import StarIcon from '@mui/icons-material/Star';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import { TariffPlan as PlanName, PaidTariff } from '@/features/auth/plan';

export type PlanUI = {
  name: PlanName;
  price: string;
  description: string;
  features: readonly string[];
  highlight: boolean;
  tariffType: PaidTariff | null;
  icon?: React.ReactNode;
  minPlan?: PlanName; // если хочешь использовать для доступа
};

export const plans: readonly PlanUI[] = [
    {
      name: 'BASIC',
      price: '0 MDL',
      description: 'Start and receive first leads',
      features: [
        'Public profile',
        'Up to 5 photos',
        'Receive leads',
        'Reviews',
      ],
      highlight: false,
      tariffType: null,
      icon: null
    },
    {
      name: 'VIP',
      price: '199 MDL / month',
      description: 'More visibility, more clients',
      features: [
        'VIP badge',
        'Higher in search results',
        'Up to 10 photos',
        'Phone visible immediately',
        'Basic analytics',
      ],
      highlight: true,
      tariffType: 'VIP',
      icon: <StarIcon />,
    },
    {
      name: 'PREMIUM',
      price: '399 MDL / month',
      description: 'Maximum exposure & leads',
      features: [
        'Top positions in catalog',
        'Featured on homepage',
        'Up to 15 photos',
        'Auto-boost profile',
        'Advanced analytics',
        'Telegram / WhatsApp button',
      ],
      highlight: false,
      tariffType: 'PREMIUM',
      icon: <FlashOnIcon />,
    },
  ] as const;