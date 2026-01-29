import { Breadcrumbs, Link, Typography } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

type Crumb = { label: string; to?: string };

const pathToCrumbs: Record<string, (t: TFunction, lastSegment?: string) => Crumb[]> = {
  '/admin': (t) => [{ label: t('nav.admin') }],
  '/admin/users': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.users.title') },
  ],
  '/admin/masters': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.masters.title') },
  ],
  '/admin/leads': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('leads.title') },
  ],
  '/admin/reviews': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.reviews.title') },
  ],
  '/admin/reports': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.reports.title') },
  ],
  '/admin/payments': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.payments.title') },
  ],
  '/admin/categories': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.categories.title') },
  ],
  '/admin/cities': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.cities.title') },
  ],
  '/admin/tariffs': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.tariffs.title') },
  ],
  '/admin/analytics': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('dashboard.analytics') },
  ],
  '/admin/verification-requests': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('verification.requests') },
  ],
  '/admin/security': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('security.title') },
  ],
  '/admin/system': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.system.title') },
  ],
  '/admin/audit': (t) => [
    { label: t('nav.admin'), to: '/admin' },
    { label: t('admin.audit.title') },
  ],
  '/dashboard': (t) => [{ label: t('dashboard.title') }],
  '/dashboard/profile': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.profile') },
  ],
  '/dashboard/leads': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('leads.title') },
  ],
  '/dashboard/reviews': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.reviews') },
  ],
  '/dashboard/payments': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.payments') },
  ],
  '/dashboard/analytics': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.analytics') },
  ],
  '/dashboard/pins': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.pins') },
  ],
  '/dashboard/bookings': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.bookings') },
  ],
  '/dashboard/files': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.files') },
  ],
  '/dashboard/security': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.security') },
  ],
  '/dashboard/verification': (t) => [
    { label: t('dashboard.title'), to: '/dashboard' },
    { label: t('dashboard.verification') },
  ],
  '/client-dashboard': (t) => [{ label: t('nav.clientDashboard') }],
  '/client-dashboard/bookings': (t) => [
    { label: t('nav.clientDashboard'), to: '/client-dashboard' },
    { label: t('clientDashboard.bookings') },
  ],
  '/client-dashboard/leads': (t) => [
    { label: t('nav.clientDashboard'), to: '/client-dashboard' },
    { label: t('leads.title') },
  ],
  '/client-dashboard/favorites': (t) => [
    { label: t('nav.clientDashboard'), to: '/client-dashboard' },
    { label: t('favorites.title') },
  ],
  '/client-dashboard/reports': (t) => [
    { label: t('nav.clientDashboard'), to: '/client-dashboard' },
    { label: t('clientDashboard.reports') },
  ],
  '/client-dashboard/profile': (t) => [
    { label: t('nav.clientDashboard'), to: '/client-dashboard' },
    { label: t('clientDashboard.profile') },
  ],
  '/client-dashboard/security': (t) => [
    { label: t('nav.clientDashboard'), to: '/client-dashboard' },
    { label: t('dashboard.security') },
  ],
};

function getCrumbsForPath(pathname: string, t: TFunction): Crumb[] {
  const base = pathname.replace(/\/$/, '') || '/';
  const exact = pathToCrumbs[base];
  if (exact) return exact(t);

  if (base.startsWith('/admin/masters/') || base.match(/^\/admin\/[^/]+\/[^/]+/)) {
    const parent = base.replace(/\/[^/]+$/, '');
    const parentCrumbs = pathToCrumbs[parent]?.(t) ?? [{ label: t('nav.admin'), to: '/admin' }];
    return [...parentCrumbs, { label: t('common.details') }];
  }
  if (base.startsWith('/dashboard/leads/')) {
    return [
      { label: t('dashboard.title'), to: '/dashboard' },
      { label: t('leads.title'), to: '/dashboard/leads' },
      { label: t('common.details') },
    ];
  }

  const parent = base.replace(/\/[^/]+$/, '');
  const parentCrumbs = pathToCrumbs[parent]?.(t);
  if (parentCrumbs) return [...parentCrumbs, { label: base.split('/').pop() ?? '—' }];
  return [];
}

export function AppBreadcrumbs() {
  const { t } = useTranslation();
  const location = useLocation();
  const pathname = location.pathname;
  const crumbs = getCrumbsForPath(pathname, t);

  if (crumbs.length <= 1) return null;

  return (
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" sx={{ color: 'text.secondary', opacity: 0.8 }} />}
      sx={{ mb: 2 }}
    >
      {crumbs.map((c, i) =>
        c.to && i < crumbs.length - 1 ? (
          <Link
            key={c.to + i}
            component={RouterLink}
            to={c.to}
            underline="hover"
            color="text.secondary"
            sx={{ fontSize: '0.875rem' }}
          >
            {c.label}
          </Link>
        ) : (
          <Typography key={c.label + i} color="text.primary" sx={{ fontSize: '0.875rem', fontWeight: 600 }}>
            {c.label}
          </Typography>
        ),
      )}
    </Breadcrumbs>
  );
}
