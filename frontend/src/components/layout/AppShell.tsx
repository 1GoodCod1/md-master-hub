import { useState, useEffect } from 'react';
import { Outlet, Link as RouterLink, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Moon,
  Sun,
  Users,
  Lightbulb,
  CreditCard,
  LayoutDashboard,
  LogIn,
  UserPlus,
  Settings,
  Menu,
  ChevronUp,
  Globe,
  Shield,
} from 'lucide-react';
import { setLanguage } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  selectIsAuthed,
  selectRole,
  selectRefreshToken,
  selectRestoring,
} from '@/features/auth/selectors';
import { useAuthLogoutMutation, useAuthMeQuery } from '@/features/auth/authApi';
import { toggleColorMode } from '@/features/ui/uiSlice';
import { NotificationMenu } from '@/components/common/NotificationMenu';
import { Footer } from './Footer';
import { CookieConsentBanner } from '@/components/common/CookieConsentBanner';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export function AppShell() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const refreshToken = useAppSelector(selectRefreshToken);
  const restoring = useAppSelector(selectRestoring);
  const [logout] = useAuthLogoutMutation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoadingNavbar, setShowLoadingNavbar] = useState(false);
  const colorMode = useAppSelector((s) => s.ui.colorMode);
  const closeMobileNav = () => setMobileNavOpen(false);
  const { isLoading: isLoadingMe } = useAuthMeQuery(undefined, { skip: !isAuthed });

  useEffect(() => {
    if (restoring) {
      setShowLoadingNavbar(true);
      return;
    }
    if (isAuthed && !role && isLoadingMe) {
      const timer = setTimeout(() => setShowLoadingNavbar(true), 100);
      return () => clearTimeout(timer);
    }
    setShowLoadingNavbar(false);
  }, [restoring, isAuthed, role, isLoadingMe]);

  const isDashboardOrAdmin =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/client-dashboard') ||
    location.pathname.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop((window.scrollY || document.documentElement.scrollTop) > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  async function onLogout() {
    setMobileNavOpen(false);
    setIsLoggingOut(true);
    navigate('/', { replace: true });
    try {
      await logout({ refreshToken: refreshToken ?? '' }).unwrap();
    } catch {
      // ignore
    } finally {
      setIsLoggingOut(false);
    }
  }

  const handleLanguageChange = (lang: 'en' | 'ru' | 'ro') => {
    setLanguage(lang);
  };

  const showNavbar =
    !restoring &&
    !showLoadingNavbar &&
    (!isAuthed || (isAuthed && Boolean(role)));

  const navLinkBaseClass =
    'inline-flex items-center gap-2 text-sm font-medium transition-colors rounded-none px-3 py-2 -mb-px min-h-[2.25rem]';

  const navLinkClass = (isActive: boolean) =>
    cn(
      navLinkBaseClass,
      isActive
        ? 'border-b-[3px] border-amber-500 text-amber-600 dark:text-amber-400 dark:border-amber-400'
        : 'border-b-[3px] border-transparent text-foreground hover:bg-accent hover:text-accent-foreground'
    );

  const isNavCentered = isAuthed;

  return (
    <TooltipProvider delayDuration={200}>
      <AnimatePresence mode="wait">
        {showNavbar && (
          <motion.header
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'sticky top-0 z-40 w-full bg-background/85 backdrop-blur-xl',
              'border-b border-border/60 dark:border-transparent dark:shadow-none',
              'shadow-[0_1px_0_hsl(var(--border)/0.5)]'
            )}
          >
            <div className={cn('flex h-14 items-center gap-2 px-4 md:px-6', isNavCentered && 'relative')}>
              <RouterLink
                to="/"
                className="flex items-center gap-2 text-foreground no-underline hover:opacity-90 transition-opacity shrink-0"
              >
                <img
                  src={colorMode === 'dark' ? '/brand/logo-dark.svg' : '/brand/logo-light.svg'}
                  alt={t('appName')}
                  className="h-8 w-auto md:h-10 transition-transform hover:scale-[1.02]"
                />
              </RouterLink>

              <div className="flex-1" />

              {/* Desktop nav — main links centered when authed */}
              <nav
                className={cn(
                  'hidden md:flex items-center gap-1',
                  isNavCentered && 'absolute left-1/2 -translate-x-1/2'
                )}
              >
                <NavLink
                  to="/masters"
                  end={false}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  <Users className="shrink-0" strokeWidth={2} />
                  {t('nav.masters')}
                </NavLink>
                {isAuthed && (
                  <NavLink
                    to="/ideas"
                    end={false}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <Lightbulb className="shrink-0" strokeWidth={2} />
                    {t('nav.ideas')}
                  </NavLink>
                )}
                <NavLink
                  to="/plans"
                  end={false}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  <CreditCard className="shrink-0" strokeWidth={2} />
                  {t('nav.plans')}
                </NavLink>
                {isAuthed && role === 'MASTER' && (
                  <NavLink
                    to="/dashboard"
                    end={false}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <LayoutDashboard className="shrink-0" strokeWidth={2} />
                    {t('nav.dashboard')}
                  </NavLink>
                )}
                {isAuthed && role === 'CLIENT' && (
                  <NavLink
                    to="/client-dashboard"
                    end={false}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <LayoutDashboard className="shrink-0" strokeWidth={2} />
                    {t('nav.clientDashboard')}
                  </NavLink>
                )}
                {isAuthed && role === 'ADMIN' && (
                  <NavLink
                    to="/admin"
                    end={false}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <Shield className="shrink-0" strokeWidth={2} />
                    {t('nav.admin')}
                  </NavLink>
                )}
              </nav>

              {/* Desktop: right section — notifications, login/register, settings, account */}
              <div className="hidden md:flex items-center gap-1">
                {isAuthed && <NotificationMenu />}
                {!isAuthed && (
                  <>
                    <Button
                      variant="ghost"
                      className={cn(
                        navLinkBaseClass,
                        'border-b-[3px] border-transparent text-foreground hover:bg-accent hover:text-accent-foreground',
                        'dark:text-amber-400 dark:hover:text-amber-300 dark:font-semibold'
                      )}
                      asChild
                    >
                      <RouterLink to="/login">
                        <LogIn className="shrink-0" strokeWidth={2} />
                        {t('nav.login')}
                      </RouterLink>
                    </Button>
                    <Button
                      className="rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all gap-2 bg-cta text-cta-foreground hover:bg-cta/90 dark:bg-cta dark:text-cta-foreground dark:hover:bg-cta/90 dark:shadow-[0_0_20px_rgba(251,191,36,0.25)]"
                      asChild
                    >
                      <RouterLink to="/register">
                        <UserPlus className="shrink-0" strokeWidth={2} />
                        {t('nav.register')}
                      </RouterLink>
                    </Button>
                  </>
                )}

                <DropdownMenu>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-9 w-9">
                          <Settings className="h-4 w-4 shrink-0" strokeWidth={2} />
                        </Button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>{t('nav.settings')}</TooltipContent>
                  </Tooltip>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem onClick={() => dispatch(toggleColorMode())}>
                      {colorMode === 'dark' ? (
                        <Sun className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
                      ) : (
                        <Moon className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
                      )}
                      {colorMode === 'dark' ? t('theme.light') : t('theme.dark')}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled>
                      <Globe className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
                      {t('nav.language')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleLanguageChange('en')}>
                      {i18n.language === 'en' && '✓ '}English
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleLanguageChange('ru')}>
                      {i18n.language === 'ru' && '✓ '}Русский
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleLanguageChange('ro')}>
                      {i18n.language === 'ro' && '✓ '}Română
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {isAuthed && (
                  <DropdownMenu>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9">
                            <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={2} />
                          </Button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent>{t('common.account')}</TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent align="end" className="w-52">
                      {role === 'MASTER' && (
                        <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                          <LayoutDashboard className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
                          {t('nav.dashboard')}
                        </DropdownMenuItem>
                      )}
                      {role === 'CLIENT' && (
                        <DropdownMenuItem onClick={() => navigate('/client-dashboard')}>
                          <LayoutDashboard className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
                          {t('nav.clientDashboard')}
                        </DropdownMenuItem>
                      )}
                      {role === 'ADMIN' && (
                        <DropdownMenuItem onClick={() => navigate('/admin')}>
                          <Shield className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
                          {t('nav.admin')}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={onLogout}>
                        {t('common.logout')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Mobile: notifications + burger */}
              <div className="flex md:hidden items-center gap-1">
                {isAuthed && <NotificationMenu />}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label={t('nav.settings')}
                >
                  <Menu className="h-5 w-5 shrink-0" strokeWidth={2} />
                </Button>
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Mobile nav sheet */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="right" className="w-[min(85vw,20rem)]">
          <SheetHeader>
            <SheetTitle className="text-left">{t('appName')}</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col gap-1 pt-6">
            <Button variant="ghost" className="justify-start rounded-lg py-6 gap-3" asChild>
              <RouterLink to="/masters" onClick={closeMobileNav}>
                <Users className="h-5 w-5 shrink-0" strokeWidth={2} />
                {t('nav.masters')}
              </RouterLink>
            </Button>
            {isAuthed && (
              <Button variant="ghost" className="justify-start rounded-lg py-6 gap-3" asChild>
                <RouterLink to="/ideas" onClick={closeMobileNav}>
                  <Lightbulb className="h-5 w-5 shrink-0" strokeWidth={2} />
                  {t('nav.ideas')}
                </RouterLink>
              </Button>
            )}
            <Button variant="ghost" className="justify-start rounded-lg py-6 gap-3" asChild>
              <RouterLink to="/plans" onClick={closeMobileNav}>
                <CreditCard className="h-5 w-5 shrink-0" strokeWidth={2} />
                {t('nav.plans')}
              </RouterLink>
            </Button>
            {isAuthed && role === 'MASTER' && (
              <Button variant="ghost" className="justify-start rounded-lg py-6 gap-3" asChild>
                <RouterLink to="/dashboard" onClick={closeMobileNav}>
                  <LayoutDashboard className="h-5 w-5 shrink-0" strokeWidth={2} />
                  {t('nav.dashboard')}
                </RouterLink>
              </Button>
            )}
            {isAuthed && role === 'CLIENT' && (
              <Button variant="ghost" className="justify-start rounded-lg py-6 gap-3" asChild>
                <RouterLink to="/client-dashboard" onClick={closeMobileNav}>
                  <LayoutDashboard className="h-5 w-5 shrink-0" strokeWidth={2} />
                  {t('nav.clientDashboard')}
                </RouterLink>
              </Button>
            )}
            {isAuthed && role === 'ADMIN' && (
              <Button variant="ghost" className="justify-start rounded-lg py-6 gap-3" asChild>
                <RouterLink to="/admin" onClick={closeMobileNav}>
                  <Shield className="h-5 w-5 shrink-0" strokeWidth={2} />
                  {t('nav.admin')}
                </RouterLink>
              </Button>
            )}
            {!isAuthed && (
              <>
                <Button
                  variant="ghost"
                  className="justify-start rounded-lg py-6 gap-3 dark:text-amber-400 dark:font-semibold dark:hover:text-amber-300"
                  asChild
                >
                  <RouterLink to="/login" onClick={closeMobileNav}>
                    <LogIn className="h-5 w-5 shrink-0" strokeWidth={2} />
                    {t('nav.login')}
                  </RouterLink>
                </Button>
                <Button
                  className="mt-2 rounded-xl gap-3 bg-cta text-cta-foreground hover:bg-cta/90 dark:shadow-[0_0_20px_rgba(251,191,36,0.25)]"
                  asChild
                >
                  <RouterLink to="/register" onClick={closeMobileNav}>
                    <UserPlus className="h-5 w-5 shrink-0" strokeWidth={2} />
                    {t('nav.register')}
                  </RouterLink>
                </Button>
              </>
            )}
            {isAuthed && (
              <Button
                variant="ghost"
                className="justify-start rounded-lg py-6 text-foreground"
                onClick={() => {
                  closeMobileNav();
                  onLogout();
                }}
              >
                {t('common.logout')}
              </Button>
            )}
            <div className="my-4 border-t border-border" />
            <Button
              variant="ghost"
              className="justify-start rounded-lg py-6 gap-3"
              onClick={() => {
                dispatch(toggleColorMode());
                closeMobileNav();
              }}
            >
              {colorMode === 'dark' ? (
                <Sun className="h-5 w-5 shrink-0" strokeWidth={2} />
              ) : (
                <Moon className="h-5 w-5 shrink-0" strokeWidth={2} />
              )}
              {colorMode === 'dark' ? t('theme.light') : t('theme.dark')}
            </Button>
            <div className="flex flex-col pl-2 text-sm text-muted-foreground">
              <span className="py-2 font-medium text-foreground">{t('nav.language')}</span>
              <button
                type="button"
                className="py-1.5 text-left"
                onClick={() => {
                  handleLanguageChange('en');
                  closeMobileNav();
                }}
              >
                {i18n.language === 'en' && '✓ '}English
              </button>
              <button
                type="button"
                className="py-1.5 text-left"
                onClick={() => {
                  handleLanguageChange('ru');
                  closeMobileNav();
                }}
              >
                {i18n.language === 'ru' && '✓ '}Русский
              </button>
              <button
                type="button"
                className="py-1.5 text-left"
                onClick={() => {
                  handleLanguageChange('ro');
                  closeMobileNav();
                }}
              >
                {i18n.language === 'ro' && '✓ '}Română
              </button>
            </div>
          </nav>
        </SheetContent>
      </Sheet>

      <AnimatePresence>
        {!isLoggingOut && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'flex min-h-[calc(100vh-3.5rem)] flex-col bg-background transition-colors',
              !isDashboardOrAdmin && location.pathname !== '/' && 'py-6 md:py-8'
            )}
          >
            {isDashboardOrAdmin || location.pathname === '/' ? (
              <Outlet />
            ) : (
              <div className="container max-w-7xl mx-auto flex-1 px-4">
                <Outlet />
              </div>
            )}
            <Footer />
          </motion.main>
        )}
      </AnimatePresence>

      <CookieConsentBanner />

      <AnimatePresence>
        {showScrollTop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[1000]"
          >
            <Button
              size="icon"
              className="h-11 w-11 rounded-full shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl hover:-translate-y-0.5 transition-all"
              onClick={scrollToTop}
              aria-label="scroll to top"
            >
              <ChevronUp className="h-5 w-5 shrink-0" strokeWidth={2} />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </TooltipProvider>
  );
}
