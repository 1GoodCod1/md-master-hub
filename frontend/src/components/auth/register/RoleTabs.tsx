import { Box, Tabs, Tab } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import BusinessIcon from '@mui/icons-material/Business';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

interface RoleTabsProps {
  value: number;
  onChange: (role: 'CLIENT' | 'MASTER') => void;
}

export default function RoleTabs({ value, onChange }: RoleTabsProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        mb: 4,
        borderRadius: 2,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
      }}
    >
      <Tabs
        value={value}
        onChange={(_, v) => onChange(v === 0 ? 'CLIENT' : 'MASTER')}
        variant="fullWidth"
        sx={{
          '& .MuiTabs-indicator': { display: 'none' },
          '& .MuiTab-root': {
            py: 2.5,
            fontWeight: 600,
            fontSize: '1rem',
            color: 'text.secondary',
            '&.Mui-selected': {
              color: isDark ? '#ff8a50' : '#4a90e2',
              bgcolor: 'background.paper',
              borderRadius: 0,
            },
            transition: 'all 0.2s',
          },
        }}
      >
        <Tab icon={<PersonAddIcon />} iconPosition="start" label={t('auth.registerClient.title')} />
        <Tab icon={<BusinessIcon />} iconPosition="start" label={t('auth.register.masterTitle')} />
      </Tabs>
    </Box>
  );
}