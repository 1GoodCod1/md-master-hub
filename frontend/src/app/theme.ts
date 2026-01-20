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
              default: '#1a1a1a',  
              paper: '#252525'    
            },
            text: {
              primary: '#e8e8e8',  
              secondary: '#b0b0b0', 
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
        main: isDark ? '#9e9e9e' : '#4A90E2',
        light: isDark ? '#bdbdbd' : '#6BA3E8',
        dark: isDark ? '#757575' : '#357ABD',
        contrastText: isDark ? '#1a1a1a' : '#ffffff',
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
              backgroundColor: '#9e9e9e',
              color: '#1a1a1a',
              '&:hover': {
                backgroundColor: '#bdbdbd',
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
                borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#e8e8e8',
              },
              '&:hover fieldset': {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : '#4A90E2',
              },
              '&.Mui-focused fieldset': {
                borderColor: isDark ? '#9e9e9e' : '#4A90E2',
                borderWidth: '1px',
              },
              '& input:-webkit-autofill': {
                WebkitBoxShadow: isDark 
                  ? '0 0 0 1000px #252525 inset' 
                  : '0 0 0 1000px #ffffff inset',
                WebkitTextFillColor: isDark ? '#e8e8e8' : '#1a1a1a',
                caretColor: isDark ? '#ff8a50' : '#4A90E2',
                borderRadius: 2,
                transition: 'background-color 5000s ease-in-out 0s',
              },
              '& input:-webkit-autofill:hover': {
                WebkitBoxShadow: isDark 
                  ? '0 0 0 1000px #252525 inset' 
                  : '0 0 0 1000px #ffffff inset',
                WebkitTextFillColor: isDark ? '#e8e8e8' : '#1a1a1a',
              },
              '& input:-webkit-autofill:focus': {
                WebkitBoxShadow: isDark 
                  ? '0 0 0 1000px #252525 inset' 
                  : '0 0 0 1000px #ffffff inset',
                WebkitTextFillColor: isDark ? '#e8e8e8' : '#1a1a1a',
                caretColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: isDark ? '#9e9e9e' : '#4A90E2',
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            '& .MuiTabs-indicator': {
              backgroundColor: isDark ? '#9e9e9e' : '#4A90E2',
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
              color: isDark ? '#e8e8e8' : '#4A90E2',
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
