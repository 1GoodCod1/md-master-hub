import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  hasConsent,
  setCookieConsent,
  type CookieConsentChoice,
} from '@/features/cookie-consent/storage';
import { prefsCookies } from '@/utils/prefsCookies';
import { store } from '@/app/store';
import { Button } from '@/components/ui/button';

export function CookieConsentBanner() {
  const { t, i18n } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!hasConsent());
  }, []);

  const handleChoice = (choice: CookieConsentChoice) => {
    setCookieConsent(choice);
    if (choice === 'all') {
      const lang = i18n.language || 'ro';
      if (['en', 'ru', 'ro'].includes(lang)) prefsCookies.lang.set(lang);
      const theme = store.getState().ui?.colorMode || 'light';
      prefsCookies.theme.set(theme);
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-[1300] mx-auto flex max-w-[520px] flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4 shadow-lg"
    >
      <p className="min-w-[280px] flex-1 text-sm text-muted-foreground">
        {t('cookieConsent.message')}
      </p>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleChoice('necessary')}
        >
          {t('cookieConsent.necessaryOnly')}
        </Button>
        <Button size="sm" onClick={() => handleChoice('all')}>
          {t('cookieConsent.acceptAll')}
        </Button>
      </div>
    </div>
  );
}
