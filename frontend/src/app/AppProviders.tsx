import React from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { useAppSelector } from '@/app/hooks';
import { buildTheme } from '@/app/theme';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const mode = useAppSelector((s: any) => s.ui.colorMode);
  const theme = React.useMemo(() => buildTheme(mode), [mode]);

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.style.backgroundColor = mode === 'dark' ? '#1a1a1a' : '#fafafa';
    document.body.style.backgroundColor = mode === 'dark' ? '#1a1a1a' : '#fafafa';
  }, [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline 
        enableColorScheme
      />
      {children}
    </ThemeProvider>
  );
}
