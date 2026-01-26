import { Box, Stack, FormControl, InputLabel, Select, MenuItem, Chip, Tooltip, Button, useTheme } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { STATUS_OPTIONS } from '@/hooks/admin/reviews/useAdminReviews';

interface ReviewsFiltersProps {
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  allReviewsLength: number;
  onExport: () => void;
}

export default function ReviewsFilters({
  statusFilter,
  onStatusFilterChange,
  allReviewsLength,
  onExport,
}: ReviewsFiltersProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ mb: 2 }}>
      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        <Tooltip title="Export reviews to CSV">
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={onExport}
            disabled={!allReviewsLength}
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
          <InputLabel>Filter by status</InputLabel>
          <Select
            label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(String(e.target.value))}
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
                {s}
              </MenuItem>
            ))}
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
    </Box>
  );
}
