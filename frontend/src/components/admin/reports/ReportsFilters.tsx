import { Stack, FormControl, InputLabel, Select, MenuItem, Chip, Button, Tooltip, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import DownloadIcon from '@mui/icons-material/Download';

interface ReportsFiltersProps {
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  reportsListLength: number;
  onExport: () => void;
}

export default function ReportsFilters({
  statusFilter,
  onStatusFilterChange,
  reportsListLength,
  onExport,
}: ReportsFiltersProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" flexWrap="wrap">
      <Stack direction="row" spacing={2} alignItems="center">
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>{t('admin.reports.filterByStatus')}</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            label={t('admin.reports.filterByStatus')}
            sx={{
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            }}
          >
            <MenuItem value="">{t('common.all')}</MenuItem>
            <MenuItem value="PENDING">{t('admin.reports.status.PENDING')}</MenuItem>
            <MenuItem value="REVIEWED">{t('admin.reports.status.REVIEWED')}</MenuItem>
            <MenuItem value="RESOLVED">{t('admin.reports.status.RESOLVED')}</MenuItem>
            <MenuItem value="REJECTED">{t('admin.reports.status.REJECTED')}</MenuItem>
          </Select>
        </FormControl>
        {statusFilter && (
          <Chip
            label={`Filter: ${statusFilter}`}
            onDelete={() => onStatusFilterChange('')}
            sx={{
              bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
              color: isDark ? '#6BB6FF' : '#4A90E2',
              fontWeight: 600,
            }}
          />
        )}
      </Stack>
      <Tooltip title="Export reports to CSV">
        <span style={{ display: 'inline-block' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={onExport}
            disabled={!reportsListLength}
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              fontWeight: 500,
              '&:hover': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
              },
            }}
          >
            Export
          </Button>
        </span>
      </Tooltip>
    </Stack>
  );
}
