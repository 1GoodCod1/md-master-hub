import { useState } from 'react';
import {
  Badge,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import QueryStatsOutlinedIcon from '@mui/icons-material/QueryStatsOutlined';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import PushPinIcon from '@mui/icons-material/PushPin';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SecurityIcon from '@mui/icons-material/Security';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ChatIcon from '@mui/icons-material/Chat';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppBreadcrumbs } from '@/components/common/AppBreadcrumbs';
import { VerificationRequiredBanner } from '@/components/common/VerificationRequiredBanner';
import { useAppSelector } from '@/app/hooks';
import { selectPlan, selectRole, selectIsVerified } from '@/features/auth/selectors';
import { TariffPlan, hasMinPlan } from '@/features/auth/plan';
import { useGetUnreadCountQuery } from '@/features/chat/chatApi';

const drawerWidth = 268;

type NavItem = {
  key: string;
  label: string;
  to: string;
  icon: JSX.Element;
  minPlan: TariffPlan;
};

const getItems = (t: any): NavItem[] => [
  { key: 'overview', label: t('dashboard.overview'), to: '/dashboard', icon: <DashboardOutlinedIcon />, minPlan: 'BASIC' },
  { key: 'profile', label: t('dashboard.profile'), to: '/dashboard/profile', icon: <PersonOutlineOutlinedIcon />, minPlan: 'BASIC' },
  { key: 'leads', label: t('dashboard.leads'), to: '/dashboard/leads', icon: <MailOutlineOutlinedIcon />, minPlan: 'BASIC' },
  { key: 'chat', label: t('dashboard.chat', 'Чаты'), to: '/dashboard/chat', icon: <ChatIcon />, minPlan: 'BASIC' },
  { key: 'reviews', label: t('dashboard.reviews'), to: '/dashboard/reviews', icon: <RateReviewOutlinedIcon />, minPlan: 'BASIC' },
  { key: 'payments', label: t('dashboard.payments'), to: '/dashboard/payments', icon: <PaidOutlinedIcon />, minPlan: 'BASIC' },
  { key: 'analytics', label: t('dashboard.analytics'), to: '/dashboard/analytics', icon: <QueryStatsOutlinedIcon />, minPlan: 'VIP' },
  { key: 'pins', label: t('dashboard.pins'), to: '/dashboard/pins', icon: <PushPinIcon />, minPlan: 'BASIC' },
  { key: 'bookings', label: t('dashboard.bookings'), to: '/dashboard/bookings', icon: <CalendarTodayIcon />, minPlan: 'BASIC' },
  { key: 'files', label: t('dashboard.files'), to: '/dashboard/files', icon: <AttachFileOutlinedIcon />, minPlan: 'BASIC' },
  { key: 'security', label: t('dashboard.security'), to: '/dashboard/security', icon: <SecurityIcon />, minPlan: 'BASIC' },
  { key: 'verification', label: t('dashboard.verification'), to: '/dashboard/verification', icon: <VerifiedUserIcon />, minPlan: 'BASIC' },
];


export function DashboardLayout() {
  const { t } = useTranslation();
  const loc = useLocation();
  const nav = useNavigate();
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadLeads = useAppSelector((s) => s.socket.unreadLeads);
  const unreadReviews = useAppSelector((s) => s.socket.unreadReviews);
  const { data: chatUnreadData } = useGetUnreadCountQuery(undefined, { pollingInterval: 30000 });
  const unreadChats = chatUnreadData?.count || 0;
  
  const plan: TariffPlan = useAppSelector(selectPlan) ?? 'BASIC';
  const role = useAppSelector(selectRole);
  const isVerified = useAppSelector(selectIsVerified);
  const items = getItems(t);
  const visibleItems = items.filter((it) => hasMinPlan(plan, it.minPlan));

  const badgeFor = (key: string) => {
    if (key === 'leads') return unreadLeads;
    if (key === 'reviews') return unreadReviews;
    if (key === 'chat') return unreadChats;
    return 0;
  };

  const content = (
    <Box sx={{ p: 2 }}>
      <Typography variant="overline" sx={{ opacity: 0.7, letterSpacing: 1 }}>
        MASTER
      </Typography>
      <List sx={{ mt: 1 }}>
        {visibleItems.map((it) => {
          const selected = loc.pathname === it.to;
          const badge = badgeFor(it.key);
          return (
            <ListItemButton
              key={it.to}
              selected={selected}
              onClick={() => {
                nav(it.to);
                setMobileOpen(false);
              }}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>
                <Badge
                  color="primary"
                  badgeContent={badge}
                  invisible={!badge}
                  overlap="circular"
                  sx={{ '& .MuiBadge-badge': { fontWeight: 800 } }}
                >
                  {it.icon}
                </Badge>
              </ListItemIcon>
              <ListItemText primary={it.label} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 0, md: 2 }, height: '100%', minHeight: 0 }}>
      {!isMdUp && (
        <Stack direction="row" alignItems="center" spacing={1} sx={{ py: 1, px: 1, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <IconButton onClick={() => setMobileOpen(true)} size="medium" aria-label={t('nav.settings')} sx={{ minWidth: 44, minHeight: 44 }}>
            <MenuOutlinedIcon />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.1rem' }}>
            {t('dashboard.title')}
          </Typography>
        </Stack>
      )}

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMdUp ? 'permanent' : 'temporary'}
          open={isMdUp ? true : mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRadius: isMdUp ? 3 : 0,
              mr: 2,
              borderColor: 'divider',
            },
          }}
        >
          {content}
        </Drawer>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, py: { xs: 2, md: 3 }, px: { xs: 2, md: 0 } }}>
        <AppBreadcrumbs />
        {role === 'MASTER' && (
          <VerificationRequiredBanner role="MASTER" isVerified={isVerified} />
        )}
        <Outlet />
      </Box>
    </Box>
  );
}
