import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  selectIsAuthed,
  selectRole,
  selectRefreshToken,
  selectRestoring,
} from '@/features/auth/selectors';
import { useAuthLogoutMutation, useAuthMeQuery } from '@/features/auth/authApi';
import { toggleColorMode } from '@/features/ui/uiSlice';
import { setLanguage } from '@/i18n';
import type { SupportedLanguage } from './types';
import { cn } from '@/lib/utils';

const SCROLL_THRESHOLD = 300;

export function useAppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const refreshToken = useAppSelector(selectRefreshToken);
  const restoring = useAppSelector(selectRestoring);
  const [logout] = useAuthLogoutMutation();
  const { isLoading: isLoadingMe } = useAuthMeQuery(undefined, { skip: !isAuthed });

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoadingNavbar, setShowLoadingNavbar] = useState(false);
  const colorMode = useAppSelector((s) => s.ui.colorMode);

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

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(
        (window.scrollY || document.documentElement.scrollTop) > SCROLL_THRESHOLD
      );
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isDashboardOrAdmin =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/client-dashboard') ||
    location.pathname.startsWith('/admin');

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

  const closeMobileNav = () => setMobileNavOpen(false);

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

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setLanguage(lang);
  };

  const handleToggleColorMode = () => {
    dispatch(toggleColorMode());
  };

  return {
    isAuthed,
    role,
    colorMode,
    mobileNavOpen,
    setMobileNavOpen,
    showScrollTop,
    isLoggingOut,
    showNavbar,
    isDashboardOrAdmin,
    location,
    navLinkBaseClass,
    navLinkClass,
    isNavCentered,
    closeMobileNav,
    scrollToTop,
    onLogout,
    handleLanguageChange,
    handleToggleColorMode,
  };
}
