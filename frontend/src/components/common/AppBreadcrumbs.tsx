import { Breadcrumbs, Link, Typography } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

type Crumb = { label: string; to?: string };

const pathToCrumbs: Record<string, (t: TFunction, lastSegment?: string) => Crumb[]> = {
  '/admin': (t) => [{ label: t('nav.admin', { defaultValue: 'Admin' }) }],
  '/admin/users': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.users', { defaultValue: 'Users' }) },
  ],
  '/admin/masters': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.masters', { defaultValue: 'Masters' }) },
  ],
  '/admin/leads': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('leads.title', { defaultValue: 'Leads' }) },
  ],
  '/admin/reviews': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.reviews', { defaultValue: 'Reviews' }) },
  ],
  '/admin/reports': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.reports', { defaultValue: 'Reports' }) },
  ],
  '/admin/payments': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.payments', { defaultValue: 'Payments' }) },
  ],
  '/admin/categories': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.categories', { defaultValue: 'Categories' }) },
  ],
  '/admin/cities': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.cities', { defaultValue: 'Cities' }) },
  ],
  '/admin/tariffs': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.tariffs', { defaultValue: 'Tariffs' }) },
  ],
  '/admin/analytics': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('dashboard.analytics', { defaultValue: 'Analytics' }) },
  ],
  '/admin/verification-requests': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('verification.requests', { defaultValue: 'Verification Requests' }) },
  ],
  '/admin/security': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('security.title', { defaultValue: 'Security' }) },
  ],
  '/admin/system': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.system', { defaultValue: 'System' }) },
  ],
  '/admin/audit': (t) => [
    { label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' },
    { label: t('admin.audit', { defaultValue: 'Audit' }) },
  ],
  '/dashboard': (t) => [{ label: t('dashboard.title', { defaultValue: 'Dashboard' }) }],
  '/dashboard/profile': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.profile', { defaultValue: 'Profile' }) },
  ],
  '/dashboard/leads': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('leads.title', { defaultValue: 'Leads' }) },
  ],
  '/dashboard/reviews': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.reviews', { defaultValue: 'Reviews' }) },
  ],
  '/dashboard/payments': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.payments', { defaultValue: 'Payments' }) },
  ],
  '/dashboard/analytics': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.analytics', { defaultValue: 'Analytics' }) },
  ],
  '/dashboard/pins': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.pins', { defaultValue: 'Pins' }) },
  ],
  '/dashboard/bookings': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.bookings', { defaultValue: 'Bookings' }) },
  ],
  '/dashboard/files': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.files', { defaultValue: 'Files' }) },
  ],
  '/dashboard/security': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.security', { defaultValue: 'Security' }) },
  ],
  '/dashboard/verification': (t) => [
    { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
    { label: t('dashboard.verification', { defaultValue: 'Verification' }) },
  ],
  '/client-dashboard': (t) => [{ label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }) }],
  '/client-dashboard/bookings': (t) => [
    { label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }), to: '/client-dashboard' },
    { label: t('client.bookings', { defaultValue: 'Bookings' }) },
  ],
  '/client-dashboard/leads': (t) => [
    { label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }), to: '/client-dashboard' },
    { label: t('leads.title', { defaultValue: 'Leads' }) },
  ],
  '/client-dashboard/favorites': (t) => [
    { label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }), to: '/client-dashboard' },
    { label: t('favorites.title', { defaultValue: 'Favorites' }) },
  ],
  '/client-dashboard/reports': (t) => [
    { label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }), to: '/client-dashboard' },
    { label: t('client.reports', { defaultValue: 'Reports' }) },
  ],
  '/client-dashboard/profile': (t) => [
    { label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }), to: '/client-dashboard' },
    { label: t('dashboard.profile', { defaultValue: 'Profile' }) },
  ],
  '/client-dashboard/security': (t) => [
    { label: t('nav.clientDashboard', { defaultValue: 'Client Dashboard' }), to: '/client-dashboard' },
    { label: t('dashboard.security', { defaultValue: 'Security' }) },
  ],
};

function getCrumbsForPath(pathname: string, t: TFunction): Crumb[] {
  const base = pathname.replace(/\/$/, '') || '/';
  const exact = pathToCrumbs[base];
  if (exact) return exact(t);

  if (base.startsWith('/admin/masters/') || base.match(/^\/admin\/[^/]+\/[^/]+/)) {
    const parent = base.replace(/\/[^/]+$/, '');
    const parentCrumbs = pathToCrumbs[parent]?.(t) ?? [{ label: t('nav.admin', { defaultValue: 'Admin' }), to: '/admin' }];
    return [...parentCrumbs, { label: t('common.details', { defaultValue: 'Details' }) }];
  }
  if (base.startsWith('/dashboard/leads/')) {
    return [
      { label: t('dashboard.title', { defaultValue: 'Dashboard' }), to: '/dashboard' },
      { label: t('leads.title', { defaultValue: 'Leads' }), to: '/dashboard/leads' },
      { label: t('common.details', { defaultValue: 'Details' }) },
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
