import { useState, useEffect } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { hasConsent, setCookieConsent, type CookieConsentChoice } from '@/features/cookie-consent/storage';
import { prefsCookies } from '@/utils/prefsCookies';
import { store } from '@/app/store';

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
    <Paper
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 16,
        left: 16,
        right: 16,
        zIndex: 1300,
        p: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        maxWidth: { sm: 520 },
        mx: { sm: 'auto' },
      }}
    >
      <Typography variant="body2" color="text.secondary" sx={{ flex: '1 1 280px' }}>
        {t('cookieConsent.message')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
        <Button size="small" variant="outlined" onClick={() => handleChoice('necessary')}>
          {t('cookieConsent.necessaryOnly')}
        </Button>
        <Button size="small" variant="contained" onClick={() => handleChoice('all')}>
          {t('cookieConsent.acceptAll')}
        </Button>
      </Box>
    </Paper>
  );
}
