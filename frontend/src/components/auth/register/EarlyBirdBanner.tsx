import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface EarlyBirdBannerProps {
  remainingSlots: number;
}

export default function EarlyBirdBanner({ remainingSlots }: EarlyBirdBannerProps) {
  const { t } = useTranslation();
  if (remainingSlots <= 0) return null;

  return (
    <div className="relative mb-6 overflow-hidden rounded-lg p-5 shadow-lg" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)' }}>
      <div
        className="absolute -right-5 -top-5 size-24 rounded-full bg-white/10"
        aria-hidden
      />
      <div
        className="absolute -bottom-8 -left-8 size-32 rounded-full bg-white/5"
        aria-hidden
      />

      <div className="relative z-10">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="size-6" />
          <h2 className="text-lg font-bold">{t('auth.earlyBird.title')}</h2>
        </div>

        <p className="mb-3 font-medium">
          {t('auth.earlyBird.description')}
          <strong>{t('auth.earlyBird.descriptionBold')}</strong>
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm opacity-95">{t('auth.earlyBird.remainingSlots')}</span>
          <Badge
            className="border-0 bg-white/25 font-bold text-white"
            variant="secondary"
          >
            {remainingSlots}
          </Badge>
        </div>
      </div>
    </div>
  );
}
