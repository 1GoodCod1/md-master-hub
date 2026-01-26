import { Stack, FormControl, InputLabel, Select, MenuItem, TextField, Button, Tooltip, useTheme } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { STATUS_OPTIONS } from '@/hooks/admin/leads/useAdminLeads';

interface LeadsFiltersProps {
  status: string;
  dateFrom: string;
  dateTo: string;
  allLeadsLength: number;
  onStatusChange: (value: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onExport: () => void;
}

export default function LeadsFilters({
  status,
  dateFrom,
  dateTo,
  allLeadsLength,
  onStatusChange,
  onDateFromChange,
  onDateToChange,
  onExport,
}: LeadsFiltersProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
      <Tooltip title="Export leads to CSV">
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadIcon />}
          onClick={onExport}
          disabled={!allLeadsLength}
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
      </Tooltip>
      <FormControl size="small" sx={{ minWidth: 180 }}>
        <InputLabel>Status</InputLabel>
        <Select
          label="Status"
          value={status}
          onChange={(e) => onStatusChange(String(e.target.value))}
          sx={{
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
          }}
        >
          <MenuItem value="">All Statuses</MenuItem>
          {STATUS_OPTIONS.map((s) => (
            <MenuItem key={s} value={s}>
              {s.replace('_', ' ')}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <TextField
        size="small"
        label="Date from (YYYY-MM-DD)"
        value={dateFrom}
        onChange={(e) => onDateFromChange(e.target.value)}
        type="date"
        InputLabelProps={{ shrink: true }}
        sx={{
          minWidth: 180,
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
            '&.Mui-focused fieldset': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
          },
        }}
      />
      <TextField
        size="small"
        label="Date to (YYYY-MM-DD)"
        value={dateTo}
        onChange={(e) => onDateToChange(e.target.value)}
        type="date"
        InputLabelProps={{ shrink: true }}
        sx={{
          minWidth: 180,
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
            '&.Mui-focused fieldset': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
          },
        }}
      />
    </Stack>
  );
}
