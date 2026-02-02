import { createTheme, responsiveFontSizes, ThemeOptions } from '@mui/material/styles';
import type { ColorMode } from '@/features/ui/uiSlice';

/** Premium palette: teal/emerald accent, warm neutrals */
const LIGHT_ACCENT = '#0D9488';   // Teal - trustworthy, professional
const LIGHT_ACCENT_HOVER = '#0F766E';
const DARK_ACCENT = '#14B8A6';   // Emerald
const DARK_ACCENT_HOVER = '#2DD4BF';

export function buildTheme(mode: ColorMode) {
  const isDark = mode === 'dark';

  const options: ThemeOptions = {
    palette: {
      mode,
      ...(isDark
        ? {
            background: {
              default: '#0F172A',
              paper: '#1E293B',
            },
            text: {
              primary: '#F1F5F9',
              secondary: '#94A3B8',
            },
            divider: 'rgba(255, 255, 255, 0.06)',
            action: {
              hover: 'rgba(255, 255, 255, 0.05)',
              selected: 'rgba(255, 255, 255, 0.08)',
            },
          }
        : {
            background: { default: '#F8F7F4', paper: '#FFFFFF' },
            text: {
              primary: '#1E293B',
              secondary: '#64748B',
            },
          }),
      primary: {
        main: isDark ? DARK_ACCENT : LIGHT_ACCENT,
        light: isDark ? '#2DD4BF' : '#14B8A6',
        dark: isDark ? '#0D9488' : LIGHT_ACCENT_HOVER,
        contrastText: '#FFFFFF',
      },
      warning: {
        main: '#F59E0B',
        light: '#FBBF24',
        dark: '#D97706',
      },
      info: {
        main: '#0EA5E9',
        light: '#38BDF8',
        dark: '#0284C7',
      },
      success: {
        main: '#10B981',
        light: '#34D399',
        dark: '#059669',
      },
      error: {
        main: '#EF4444',
        light: '#F87171',
        dark: '#DC2626',
      },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily:
        "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      h1: { fontWeight: 800, letterSpacing: '-0.03em' },
      h2: { fontWeight: 800, letterSpacing: '-0.025em' },
      h3: { fontWeight: 700, letterSpacing: '-0.02em' },
      h4: { fontWeight: 700, letterSpacing: -0.5 },
      h5: { fontWeight: 700, letterSpacing: -0.4 },
      h6: { fontWeight: 600, letterSpacing: -0.2 },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        defaultProps: { color: 'transparent' },
        styleOverrides: {
          root: {
            backdropFilter: 'saturate(180%) blur(12px)',
            borderBottom: '1px solid',
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          contained: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 12,
            ...(isDark && {
              backgroundColor: DARK_ACCENT,
              color: '#FFFFFF',
              '&:hover': {
                backgroundColor: DARK_ACCENT_HOVER,
              },
            }),
          },
          outlined: {
            textTransform: 'none',
            fontWeight: 500,
            borderRadius: 12,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: '1px solid',
            borderRadius: 16,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              '& fieldset': {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
              },
              '&:hover fieldset': {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : LIGHT_ACCENT,
              },
              '&.Mui-focused fieldset': {
                borderColor: isDark ? DARK_ACCENT : LIGHT_ACCENT,
                borderWidth: '2px',
              },
              '& input:-webkit-autofill': {
                WebkitBoxShadow: isDark
                  ? '0 0 0 1000px #1E293B inset'
                  : '0 0 0 1000px #FFFFFF inset',
                WebkitTextFillColor: isDark ? '#F1F5F9' : '#1E293B',
                caretColor: isDark ? DARK_ACCENT : LIGHT_ACCENT,
                borderRadius: 12,
                transition: 'background-color 5000s ease-in-out 0s',
              },
              '& input:-webkit-autofill:hover': {
                WebkitBoxShadow: isDark
                  ? '0 0 0 1000px #1E293B inset'
                  : '0 0 0 1000px #FFFFFF inset',
                WebkitTextFillColor: isDark ? '#F1F5F9' : '#1E293B',
              },
              '& input:-webkit-autofill:focus': {
                WebkitBoxShadow: isDark
                  ? '0 0 0 1000px #1E293B inset'
                  : '0 0 0 1000px #FFFFFF inset',
                WebkitTextFillColor: isDark ? '#F1F5F9' : '#1E293B',
                caretColor: isDark ? DARK_ACCENT : LIGHT_ACCENT,
              },
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: isDark ? DARK_ACCENT : LIGHT_ACCENT,
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            '& .MuiTabs-indicator': {
              backgroundColor: isDark ? DARK_ACCENT : LIGHT_ACCENT,
            },
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            '&.Mui-selected': {
              color: isDark ? '#F1F5F9' : LIGHT_ACCENT,
            },
          },
        },
      },
    },
  };

  let theme = createTheme(options);
  theme = createTheme(theme, {
    components: {
      MuiAppBar: {
        styleOverrides: {
          root: {
            borderColor: theme.palette.divider,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderColor: theme.palette.divider,
          },
        },
      },
    },
  });

  return responsiveFontSizes(theme);
}
