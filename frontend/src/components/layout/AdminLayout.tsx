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
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppBreadcrumbs } from '@/components/common/AppBreadcrumbs';
import { useTheme } from '@mui/material/styles';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LocationCityOutlinedIcon from '@mui/icons-material/LocationCityOutlined';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import QueryStatsOutlinedIcon from '@mui/icons-material/QueryStatsOutlined';
import SettingsSuggestOutlinedIcon from '@mui/icons-material/SettingsSuggestOutlined';
import PolicyOutlinedIcon from '@mui/icons-material/PolicyOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';

const drawerWidth = 286;

const items = [
  { key: 'dashboard', to: '/admin', icon: <DashboardOutlinedIcon /> },
  { key: 'users', to: '/admin/users', icon: <GroupOutlinedIcon /> },
  { key: 'masters', to: '/admin/masters', icon: <EngineeringOutlinedIcon /> },
  { key: 'leads', to: '/admin/leads', icon: <MailOutlineOutlinedIcon /> },
  { key: 'reviews', to: '/admin/reviews', icon: <RateReviewOutlinedIcon /> },
  { key: 'reports', to: '/admin/reports', icon: <ReportProblemIcon /> },
  { key: 'payments', to: '/admin/payments', icon: <PaidOutlinedIcon /> },
  { key: 'categories', to: '/admin/categories', icon: <CategoryOutlinedIcon /> },
  { key: 'cities', to: '/admin/cities', icon: <LocationCityOutlinedIcon /> },
  { key: 'tariffs', to: '/admin/tariffs', icon: <AttachMoneyIcon /> },
  { key: 'analytics', to: '/admin/analytics', icon: <QueryStatsOutlinedIcon /> },
  { key: 'verificationRequests', to: '/admin/verification-requests', icon: <VerifiedUserIcon /> },
  { key: 'ideas', to: '/admin/ideas', icon: <LightbulbOutlinedIcon /> },
  { key: 'security', to: '/admin/security', icon: <SecurityIcon /> },
  { key: 'system', to: '/admin/system', icon: <SettingsSuggestOutlinedIcon /> },
  { key: 'audit', to: '/admin/audit', icon: <PolicyOutlinedIcon /> },
];

export function AdminLayout() {
  const { t } = useTranslation();
  const loc = useLocation();
  const nav = useNavigate();
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadLeads = useAppSelector((s) => s.socket.unreadLeads);
  const unreadReviews = useAppSelector((s) => s.socket.unreadReviews);

  const badgeFor = (key: string) => {
    if (key === 'leads') return unreadLeads;
    if (key === 'reviews') return unreadReviews;
    return 0;
  };

  const content = (
    <Box sx={{ p: 2 }}>
      <Typography variant="overline" sx={{ opacity: 0.7, letterSpacing: 1 }}>
        {t('nav.admin')}
      </Typography>
      <List sx={{ mt: 1 }}>
        {items.map((it) => {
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
              <ListItemText primary={(it as any).label || t(`admin.nav.${it.key}`)} />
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
          <IconButton onClick={() => setMobileOpen(true)} size="medium" aria-label="Menu" sx={{ minWidth: 44, minHeight: 44 }}>
            <MenuOutlinedIcon />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.1rem' }}>
            {t('nav.admin')}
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
        <Outlet />
      </Box>
    </Box>
  );
}
