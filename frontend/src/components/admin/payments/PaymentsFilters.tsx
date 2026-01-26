import { Stack, FormControl, InputLabel, Select, MenuItem, Button, Tooltip, Chip, useTheme } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';

interface PaymentsFiltersProps {
  status: string;
  allPaymentsLength: number;
  onStatusChange: (value: string) => void;
  onExport: () => void;
}

export default function PaymentsFilters({
  status,
  allPaymentsLength,
  onStatusChange,
  onExport,
}: PaymentsFiltersProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
      <Tooltip title="Export payments to CSV">
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadIcon />}
          onClick={onExport}
          disabled={!allPaymentsLength}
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
      <FormControl size="small" sx={{ minWidth: 200 }}>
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
          <MenuItem value="PENDING">PENDING</MenuItem>
          <MenuItem value="PAID">PAID</MenuItem>
          <MenuItem value="COMPLETED">COMPLETED</MenuItem>
          <MenuItem value="FAILED">FAILED</MenuItem>
          <MenuItem value="CANCELLED">CANCELLED</MenuItem>
        </Select>
      </FormControl>
      {status && (
        <Chip
          label={`Filter: ${status}`}
          onDelete={() => onStatusChange('')}
          sx={{
            bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
            color: isDark ? '#6BB6FF' : '#4A90E2',
            fontWeight: 600,
          }}
        />
      )}
    </Stack>
  );
}
