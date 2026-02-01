import { createTheme, responsiveFontSizes, ThemeOptions } from '@mui/material/styles';
import type { ColorMode } from '@/features/ui/uiSlice';

export function buildTheme(mode: ColorMode) {
  const isDark = mode === 'dark';
  
  const options: ThemeOptions = {
    palette: {
      mode,
      ...(isDark
        ? {
            background: {
              default: '#0f1419',  // Глубокий тёмный, приятный для глаз
              paper: '#1c2128',   // Карточки — мягкий slate
            },
            text: {
              primary: '#e6edf3',  // Мягкий светлый
              secondary: '#8b949e', // Приглушённый серый
            },
            divider: 'rgba(255, 255, 255, 0.08)',
            action: {
              hover: 'rgba(255, 255, 255, 0.06)',
              selected: 'rgba(255, 255, 255, 0.1)',
            },
          }
        : {
            background: { default: '#fafafa', paper: '#ffffff' },
          }),
      primary: {
        main: isDark ? '#58a6ff' : '#4A90E2', // Мягкий синий акцент для dark — приятный и читаемый
        light: isDark ? '#79c0ff' : '#6BA3E8',
        dark: isDark ? '#388bfd' : '#357ABD',
        contrastText: '#ffffff',
      },
      warning: {
        main: '#ff9800',
        light: '#ffb74d',
        dark: '#f57c00',
      },
      info: {
        main: '#2196f3',
        light: '#64b5f6',
        dark: '#1976d2',
      },
      success: {
        main: '#4caf50',
        light: '#81c784',
        dark: '#388e3c',
      },
      error: {
        main: '#f44336',
        light: '#e57373',
        dark: '#d32f2f',
      },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily:
        "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, 'Apple Color Emoji', 'Segoe UI Emoji'",
      h4: { fontWeight: 800, letterSpacing: -0.5 },
      h5: { fontWeight: 800, letterSpacing: -0.4 },
      h6: { fontWeight: 700, letterSpacing: -0.2 },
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
            backdropFilter: 'saturate(180%) blur(10px)',
            borderBottom: '1px solid',
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          contained: {
            ...(isDark && {
              backgroundColor: '#58a6ff',
              color: '#ffffff',
              '&:hover': {
                backgroundColor: '#79c0ff',
              },
            }),
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: '1px solid',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              '& fieldset': {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#e8e8e8',
              },
              '&:hover fieldset': {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.25)' : '#4A90E2',
              },
              '&.Mui-focused fieldset': {
                borderColor: isDark ? '#58a6ff' : '#4A90E2',
                borderWidth: '1px',
              },
              '& input:-webkit-autofill': {
                WebkitBoxShadow: isDark 
                  ? '0 0 0 1000px #1c2128 inset' 
                  : '0 0 0 1000px #ffffff inset',
                WebkitTextFillColor: isDark ? '#e6edf3' : '#1a1a1a',
                caretColor: isDark ? '#58a6ff' : '#4A90E2',
                borderRadius: 2,
                transition: 'background-color 5000s ease-in-out 0s',
              },
              '& input:-webkit-autofill:hover': {
                WebkitBoxShadow: isDark 
                  ? '0 0 0 1000px #1c2128 inset' 
                  : '0 0 0 1000px #ffffff inset',
                WebkitTextFillColor: isDark ? '#e6edf3' : '#1a1a1a',
              },
              '& input:-webkit-autofill:focus': {
                WebkitBoxShadow: isDark 
                  ? '0 0 0 1000px #1c2128 inset' 
                  : '0 0 0 1000px #ffffff inset',
                WebkitTextFillColor: isDark ? '#e6edf3' : '#1a1a1a',
                caretColor: isDark ? '#58a6ff' : '#4A90E2',
              },
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: isDark ? '#58a6ff' : '#4A90E2',
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            '& .MuiTabs-indicator': {
              backgroundColor: isDark ? '#58a6ff' : '#4A90E2',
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
              color: isDark ? '#e6edf3' : '#4A90E2',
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
