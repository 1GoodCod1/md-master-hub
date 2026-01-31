import { useState, useEffect } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  Fab,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  useMediaQuery,
  useTheme,
  Zoom,
  Fade,
} from '@mui/material';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import { NotificationMenu } from '@/components/common/NotificationMenu';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import SettingsIcon from '@mui/icons-material/Settings';
import PeopleIcon from '@mui/icons-material/People';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LanguageIcon from '@mui/icons-material/Language';
import MenuIcon from '@mui/icons-material/Menu';
import { Outlet, Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { setLanguage } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectRole, selectRefreshToken, selectRestoring } from '@/features/auth/selectors';
import { useAuthLogoutMutation, useAuthMeQuery } from '@/features/auth/authApi';
import { toggleColorMode } from '@/features/ui/uiSlice';
import { Footer } from './Footer';
import { CookieConsentBanner } from '@/components/common/CookieConsentBanner';

const NAV_DRAWER_WIDTH = 280;

export function AppShell() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const refreshToken = useAppSelector(selectRefreshToken);
  const restoring = useAppSelector(selectRestoring);
  const [logout] = useAuthLogoutMutation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [settingsAnchorEl, setSettingsAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoadingNavbar, setShowLoadingNavbar] = useState(false);
  const colorMode = useAppSelector((s) => s.ui.colorMode);
  const openMenu = Boolean(anchorEl);
  const openSettingsMenu = Boolean(settingsAnchorEl); 

  const closeMobileNav = () => setMobileNavOpen(false);
  const { isLoading: isLoadingMe } = useAuthMeQuery(undefined, { 
    skip: !isAuthed 
  });

  useEffect(() => {
    if (restoring) {
      setShowLoadingNavbar(true);
      return;
    }
    if (isAuthed && !role && isLoadingMe) {
      const timer = setTimeout(() => {
        setShowLoadingNavbar(true);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setShowLoadingNavbar(false);
    }
  }, [restoring, isAuthed, role, isLoadingMe]);

  const isDashboardOrAdmin = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/client-dashboard') || location.pathname.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      setShowScrollTop(scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  async function onLogout() {
    setAnchorEl(null);
    setIsLoggingOut(true);
    
    navigate('/', { replace: true });
    
    try {
      if (refreshToken) {
        logout({ refreshToken });
      } else {
        logout({ refreshToken: '' });
      }
    } catch (error) {
    } finally {
      setIsLoggingOut(false);
    }
  }

  const handleLanguageChange = (lang: 'en' | 'ru' | 'ro') => {
    setLanguage(lang);
    setSettingsAnchorEl(null);
  };

  const handleThemeToggle = () => {
    dispatch(toggleColorMode());
  };

  const showNavbar = !restoring && !showLoadingNavbar && (!isAuthed || (isAuthed && Boolean(role)));

  return (
    <>
      <Fade in={showNavbar} timeout={400}>
        <Box sx={{ display: showNavbar ? 'block' : 'none' }}>
          <AppBar 
            position="sticky" 
            elevation={2} 
            sx={{ 
              borderBottom: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            }}
          >
        <Toolbar sx={{ py: { xs: 1, sm: 1.5 } }}>
          <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 2 }} sx={{ width: '100%' }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit',
                '&:hover': { opacity: 0.8 },
              }}
            >
              <Box
                component="img"
                src={colorMode === 'dark' ? '/brand/logo-dark.svg' : '/brand/logo-light.svg'}
                alt={t('appName')}
                sx={{
                  height: { xs: 32, sm: 40 },
                  width: 'auto',
                  mr: { xs: 1, sm: 1.5 },
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.02)',
                    opacity: 0.9,
                  },
                }}
              />
            </Box>

            <Box sx={{ flex: 1 }} />

            {/* Desktop: все ссылки и кнопки в тулбаре */}
            {!isMobile && (
              <>
                <Button component={RouterLink} to="/masters" color="inherit" startIcon={<PeopleIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                  {t('nav.masters')}
                </Button>
                <Button component={RouterLink} to="/plans" color="inherit" startIcon={<WorkspacePremiumIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                  {t('nav.plans')}
                </Button>
                {isAuthed && role === 'MASTER' && (
                  <Button component={RouterLink} to="/dashboard" color="inherit" startIcon={<DashboardIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                    {t('nav.dashboard')}
                  </Button>
                )}
                {isAuthed && role === 'CLIENT' && (
                  <Button component={RouterLink} to="/client-dashboard" color="inherit" startIcon={<DashboardIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                    {t('nav.clientDashboard')}
                  </Button>
                )}
                {isAuthed && role === 'ADMIN' && (
                  <Button component={RouterLink} to="/admin" color="inherit" startIcon={<AdminPanelSettingsIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                    {t('nav.admin')}
                  </Button>
                )}
                {isAuthed && <NotificationMenu />}
                {!isAuthed && (
                  <>
                    <Button component={RouterLink} to="/login" color="inherit" startIcon={<LoginIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                      {t('nav.login')}
                    </Button>
                    <Button component={RouterLink} to="/register" variant="contained" startIcon={<PersonAddIcon />} sx={{ fontWeight: 500, textTransform: 'none', px: 2, boxShadow: '0 2px 8px rgba(74, 144, 226, 0.3)', '&:hover': { boxShadow: '0 4px 12px rgba(74, 144, 226, 0.4)' } }}>
                      {t('nav.register')}
                    </Button>
                  </>
                )}
                <Tooltip title={t('nav.settings')}>
                  <IconButton size="small" onClick={(e) => setSettingsAnchorEl(e.currentTarget)} sx={{ ml: 0.5, '&:hover': { bgcolor: 'action.hover' } }}>
                    <SettingsIcon />
                  </IconButton>
                </Tooltip>
              </>
            )}

            {/* Mobile: уведомления + бургер */}
            {isMobile && (
              <>
                {isAuthed && <NotificationMenu />}
                <IconButton aria-label={t('nav.settings')} onClick={() => setMobileNavOpen(true)} sx={{ minWidth: 44, minHeight: 44, '&:hover': { bgcolor: 'action.hover' } }}>
                  <MenuIcon />
                </IconButton>
              </>
            )}
            <Menu 
              anchorEl={settingsAnchorEl} 
              open={openSettingsMenu} 
              onClose={() => setSettingsAnchorEl(null)}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
            >
              <MenuItem onClick={handleThemeToggle}>
                <ListItemIcon>
                  {colorMode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
                </ListItemIcon>
                <ListItemText>
                  {colorMode === 'dark' ? t('theme.light') : t('theme.dark')}
                </ListItemText>
              </MenuItem>
              <Divider />
              <MenuItem disabled>
                <ListItemIcon>
                  <LanguageIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={t('nav.language')} />
              </MenuItem>
              <MenuItem onClick={() => handleLanguageChange('en')} selected={i18n.language === 'en'}>
                <ListItemText inset primary="English" />
              </MenuItem>
              <MenuItem onClick={() => handleLanguageChange('ru')} selected={i18n.language === 'ru'}>
                <ListItemText inset primary="Русский" />
              </MenuItem>
              <MenuItem onClick={() => handleLanguageChange('ro')} selected={i18n.language === 'ro'}>
                <ListItemText inset primary="Română" />
              </MenuItem>
            </Menu>

            {!isMobile && isAuthed && (
              <>
                <Tooltip title={t('common.account')}>
                  <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 0.5, '&:hover': { bgcolor: 'action.hover' } }}>
                    <AccountCircleOutlinedIcon />
                  </IconButton>
                </Tooltip>
                <Menu anchorEl={anchorEl} open={openMenu} onClose={() => setAnchorEl(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
                  {role === 'MASTER' && <MenuItem onClick={() => (setAnchorEl(null), navigate('/dashboard'))}><ListItemIcon><DashboardIcon fontSize="small" /></ListItemIcon><ListItemText primary={t('nav.dashboard')} /></MenuItem>}
                  {role === 'CLIENT' && <MenuItem onClick={() => (setAnchorEl(null), navigate('/client-dashboard'))}><ListItemIcon><DashboardIcon fontSize="small" /></ListItemIcon><ListItemText primary={t('nav.clientDashboard')} /></MenuItem>}
                  {role === 'ADMIN' && <MenuItem onClick={() => (setAnchorEl(null), navigate('/admin'))}><ListItemIcon><AdminPanelSettingsIcon fontSize="small" /></ListItemIcon><ListItemText primary={t('nav.admin')} /></MenuItem>}
                  <Divider />
                  <MenuItem onClick={onLogout}><ListItemText primary={t('common.logout')} /></MenuItem>
                </Menu>
              </>
            )}
          </Stack>
        </Toolbar>
      </AppBar>

          {/* Mobile nav Drawer (только на md и меньше) */}
          {isMobile && (
          <Drawer
            variant="temporary"
            anchor="right"
            open={mobileNavOpen}
            onClose={closeMobileNav}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: NAV_DRAWER_WIDTH, maxWidth: '85vw', boxSizing: 'border-box', pt: 2 } }}
          >
            <List dense sx={{ px: 1 }}>
              <ListItemButton component={RouterLink} to="/masters" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                <ListItemIcon sx={{ minWidth: 44 }}><PeopleIcon /></ListItemIcon>
                <ListItemText primary={t('nav.masters')} />
              </ListItemButton>
              <ListItemButton component={RouterLink} to="/plans" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                <ListItemIcon sx={{ minWidth: 44 }}><WorkspacePremiumIcon /></ListItemIcon>
                <ListItemText primary={t('nav.plans')} />
              </ListItemButton>
              {isAuthed && role === 'MASTER' && (
                <ListItemButton component={RouterLink} to="/dashboard" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                  <ListItemIcon sx={{ minWidth: 44 }}><DashboardIcon /></ListItemIcon>
                  <ListItemText primary={t('nav.dashboard')} />
                </ListItemButton>
              )}
              {isAuthed && role === 'CLIENT' && (
                <ListItemButton component={RouterLink} to="/client-dashboard" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                  <ListItemIcon sx={{ minWidth: 44 }}><DashboardIcon /></ListItemIcon>
                  <ListItemText primary={t('nav.clientDashboard')} />
                </ListItemButton>
              )}
              {isAuthed && role === 'ADMIN' && (
                <ListItemButton component={RouterLink} to="/admin" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                  <ListItemIcon sx={{ minWidth: 44 }}><AdminPanelSettingsIcon /></ListItemIcon>
                  <ListItemText primary={t('nav.admin')} />
                </ListItemButton>
              )}
              {!isAuthed && (
                <>
                  <ListItemButton component={RouterLink} to="/login" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                    <ListItemIcon sx={{ minWidth: 44 }}><LoginIcon /></ListItemIcon>
                    <ListItemText primary={t('nav.login')} />
                  </ListItemButton>
                  <ListItemButton component={RouterLink} to="/register" onClick={closeMobileNav} sx={{ borderRadius: 2, py: 1.5 }}>
                    <ListItemIcon sx={{ minWidth: 44 }}><PersonAddIcon /></ListItemIcon>
                    <ListItemText primary={t('nav.register')} />
                  </ListItemButton>
                </>
              )}
              {isAuthed && (
                <ListItemButton onClick={() => { closeMobileNav(); onLogout(); }} sx={{ borderRadius: 2, py: 1.5 }}>
                  <ListItemIcon sx={{ minWidth: 44 }}><AccountCircleOutlinedIcon /></ListItemIcon>
                  <ListItemText primary={t('common.logout')} />
                </ListItemButton>
              )}
            </List>
            <Divider sx={{ my: 1 }} />
            <List dense sx={{ px: 1 }}>
              <ListItemButton onClick={() => { closeMobileNav(); handleThemeToggle(); }} sx={{ borderRadius: 2, py: 1.5 }}>
                <ListItemIcon sx={{ minWidth: 44 }}>{colorMode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}</ListItemIcon>
                <ListItemText primary={colorMode === 'dark' ? t('theme.light') : t('theme.dark')} />
              </ListItemButton>
              <ListItemButton disabled sx={{ borderRadius: 2, py: 1.5 }}>
                <ListItemIcon sx={{ minWidth: 44 }}><LanguageIcon /></ListItemIcon>
                <ListItemText primary={t('nav.language')} />
              </ListItemButton>
              <ListItemButton onClick={() => { handleLanguageChange('en'); closeMobileNav(); }} sx={{ pl: 5, py: 1, borderRadius: 2 }}>
                <ListItemText primary="English" secondary={i18n.language === 'en' ? '✓' : undefined} />
              </ListItemButton>
              <ListItemButton onClick={() => { handleLanguageChange('ru'); closeMobileNav(); }} sx={{ pl: 5, py: 1, borderRadius: 2 }}>
                <ListItemText primary="Русский" secondary={i18n.language === 'ru' ? '✓' : undefined} />
              </ListItemButton>
              <ListItemButton onClick={() => { handleLanguageChange('ro'); closeMobileNav(); }} sx={{ pl: 5, py: 1, borderRadius: 2 }}>
                <ListItemText primary="Română" secondary={i18n.language === 'ro' ? '✓' : undefined} />
              </ListItemButton>
            </List>
          </Drawer>
          )}
        </Box>
      </Fade>

      <Fade in={!isLoggingOut} timeout={300}>
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          minHeight: 'calc(100vh - 64px)', 
          bgcolor: 'background.default',
          backgroundColor: colorMode === 'dark' ? '#1a1a1a' : '#fafafa',
          transition: 'background-color 0.2s ease',
        }}
      >
        <Box sx={{ flex: 1, py: isDashboardOrAdmin || location.pathname === '/' ? 0 : { xs: 2, md: 3 }, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {isDashboardOrAdmin ? (
            <Outlet />
          ) : location.pathname === '/' ? (
            <Outlet />
          ) : (
            <Container maxWidth="xl">
              <Outlet />
            </Container>
          )}
        </Box>
        <Footer />
      </Box>
      </Fade>

      <CookieConsentBanner />

      {/* Chat FAB on home (Figma design) */}
      {location.pathname === '/' && (
        <Fab
          component={RouterLink}
          to="/contact"
          size="medium"
          aria-label="Contact / Support"
          sx={{
            position: 'fixed',
            bottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
            right: 'max(16px, env(safe-area-inset-right, 16px))',
            zIndex: 1000,
            bgcolor: '#4A90E2',
            color: '#fff',
            boxShadow: '0 4px 12px rgba(74, 144, 226, 0.4)',
            '&:hover': {
              bgcolor: '#3a7bc8',
              boxShadow: '0 6px 16px rgba(74, 144, 226, 0.5)',
              transform: 'translateY(-2px)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          <ChatBubbleOutlineIcon />
        </Fab>
      )}

      {/* Scroll-to-top FAB on other pages */}
      <Zoom in={showScrollTop && location.pathname !== '/'}>
        <Fab
          onClick={scrollToTop}
          size="medium"
          aria-label="scroll to top"
          sx={{
            position: 'fixed',
            bottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
            right: 'max(16px, env(safe-area-inset-right, 16px))',
            zIndex: 1000,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            boxShadow: colorMode === 'dark' 
              ? '0 4px 12px rgba(158, 158, 158, 0.3)' 
              : '0 4px 12px rgba(74, 144, 226, 0.4)',
            '&:hover': {
              bgcolor: 'primary.dark',
              boxShadow: colorMode === 'dark'
                ? '0 6px 16px rgba(158, 158, 158, 0.4)'
                : '0 6px 16px rgba(74, 144, 226, 0.5)',
              transform: 'translateY(-2px)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Zoom>
    </>
  );
}
