import { Box, FormControl, InputLabel, Select, MenuItem, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import FilterListIcon from '@mui/icons-material/FilterList';
import { FilterStatus, STATUS_OPTIONS } from '@/hooks/client/leads/useClientLeads';

interface LeadsStatusFilterProps {
  status: FilterStatus;
  onChange: (status: FilterStatus) => void;
}

export default function LeadsStatusFilter({ status, onChange }: LeadsStatusFilterProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ mb: 3 }}>
      <FormControl size="small" sx={{ minWidth: 200 }}>
        <InputLabel id="status-filter-label">
          {t('clientDashboard.filterByStatus', { defaultValue: 'Filter by Status' })}
        </InputLabel>
        <Select
          labelId="status-filter-label"
          value={status}
          label={t('clientDashboard.filterByStatus', { defaultValue: 'Filter by Status' })}
          onChange={(e) => onChange(e.target.value as FilterStatus)}
          startAdornment={<FilterListIcon sx={{ mr: 1, color: 'text.secondary' }} />}
          sx={{
            borderRadius: 2,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'divider',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
          }}
        >
          <MenuItem value="ALL">{t('common.all', 'All')}</MenuItem>
          {STATUS_OPTIONS.map((s) => (
            <MenuItem key={s} value={s}>
              {t(`leads.status.${s}`, s)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
