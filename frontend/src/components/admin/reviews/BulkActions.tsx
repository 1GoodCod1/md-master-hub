import { Box, Typography, Stack, FormControl, InputLabel, Select, MenuItem, Button, Chip, useTheme } from '@mui/material';
import { STATUS_OPTIONS, StatusOption } from '@/hooks/admin/reviews/useAdminReviews';

interface BulkActionsProps {
  selection: string[];
  bulkStatus: StatusOption;
  updateStatusLoading: boolean;
  moderateLoading: boolean;
  onBulkStatusChange: (status: StatusOption) => void;
  onApplyBulkStatus: () => void;
  onApplyBulkModerate: () => void;
  onClearSelection: () => void;
}

export default function BulkActions({
  selection,
  bulkStatus,
  updateStatusLoading,
  moderateLoading,
  onBulkStatusChange,
  onApplyBulkStatus,
  onApplyBulkModerate,
  onClearSelection,
}: BulkActionsProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        p: 2.5,
        mb: 2,
        borderRadius: 2,
        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
        border: '1px solid',
        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
        Bulk Actions
      </Typography>
      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel>Change status to</InputLabel>
          <Select
            label="Change status to"
            value={bulkStatus}
            onChange={(e) => onBulkStatusChange(e.target.value as StatusOption)}
            sx={{
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
              },
            }}
          >
            {STATUS_OPTIONS.map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="contained"
          disabled={updateStatusLoading || selection.length === 0}
          onClick={onApplyBulkStatus}
          sx={{
            bgcolor: isDark ? '#ff8a50' : '#4A90E2',
            color: '#fff',
            fontWeight: 600,
            px: 3,
            boxShadow: isDark
              ? '0 2px 8px rgba(255, 138, 80, 0.3)'
              : '0 2px 8px rgba(74, 144, 226, 0.3)',
            '&:hover': {
              bgcolor: isDark ? '#ff9d6b' : '#357ABD',
              boxShadow: isDark
                ? '0 4px 12px rgba(255, 138, 80, 0.4)'
                : '0 4px 12px rgba(74, 144, 226, 0.4)',
            },
          }}
        >
          Apply to {selection.length || 0} selected
        </Button>
        <Button
          variant="outlined"
          disabled={moderateLoading || selection.length === 0}
          onClick={onApplyBulkModerate}
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            fontWeight: 600,
            px: 3,
            '&:hover': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
            },
          }}
        >
          Moderate {selection.length || 0} selected
        </Button>
        {selection.length > 0 && (
          <Chip
            label={`${selection.length} review(s) selected`}
            onDelete={onClearSelection}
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
