import { Box, Typography, Stack, FormControl, InputLabel, Select, MenuItem, Button, Chip, useTheme } from '@mui/material';
import { STATUS_OPTIONS, type StatusOption } from '@/hooks/admin/leads/useAdminLeads';

interface BulkActionsProps {
  selection: string[];
  bulkStatus: StatusOption;
  isLoading: boolean;
  onBulkStatusChange: (value: StatusOption) => void;
  onApply: () => void;
  onClearSelection: () => void;
}

export default function BulkActions({
  selection,
  bulkStatus,
  isLoading,
  onBulkStatusChange,
  onApply,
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
                {s.replace('_', ' ')}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="contained"
          disabled={isLoading || selection.length === 0}
          onClick={onApply}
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
        {selection.length > 0 && (
          <Chip
            label={`${selection.length} lead(s) selected`}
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
