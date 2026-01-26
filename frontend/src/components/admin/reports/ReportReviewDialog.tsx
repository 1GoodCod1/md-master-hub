import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Divider,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import CloseIcon from '@mui/icons-material/Close';
import { SlideTransition } from '@/components/admin/users/SlideTransition';
import { getStatusColor, getStatusBgColor } from '@/utils/reportUtils';

interface ReportReviewDialogProps {
  open: boolean;
  selectedReport: any;
  action: string;
  notes: string;
  isLoading: boolean;
  onClose: () => void;
  onActionChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  onUpdateStatus: () => void;
}

export default function ReportReviewDialog({
  open,
  selectedReport,
  action,
  notes,
  isLoading,
  onClose,
  onActionChange,
  onNotesChange,
  onUpdateStatus,
}: ReportReviewDialogProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={SlideTransition}
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: selectedReport ? getStatusColor(selectedReport.status) : '#DC143C',
              boxShadow: selectedReport
                ? `0 3px 10px ${getStatusColor(selectedReport.status)}60`
                : '0 3px 10px #DC143C60',
            }}
          >
            <ReportProblemIcon sx={{ fontSize: 24, color: '#fff' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {t('admin.reports.reviewReport')}
          </Typography>
        </Stack>
        <IconButton
          size="small"
          onClick={onClose}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
            },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 3 }}>
        {selectedReport && (
          <Stack spacing={3}>
            {/* Report Summary */}
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: getStatusBgColor(selectedReport.status, isDark),
                border: '1px solid',
                borderColor: `${getStatusColor(selectedReport.status)}40`,
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                Report #{selectedReport.id.slice(0, 8)}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip
                  label={selectedReport.reason}
                  sx={{
                    bgcolor: '#DC143C',
                    color: '#fff',
                    fontWeight: 600,
                  }}
                />
                <Chip
                  label={t(`admin.reports.status.${selectedReport.status}`)}
                  sx={{
                    bgcolor: getStatusColor(selectedReport.status),
                    color: '#fff',
                    fontWeight: 600,
                  }}
                />
              </Stack>
            </Box>

            <Divider />

            {/* Action Selection */}
            <FormControl fullWidth>
              <InputLabel>{t('admin.reports.action')}</InputLabel>
              <Select
                value={action}
                onChange={(e) => onActionChange(e.target.value)}
                label={t('admin.reports.action')}
                sx={{
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  },
                }}
              >
                <MenuItem value="NO_ACTION">{t('admin.reports.actions.NO_ACTION')}</MenuItem>
                <MenuItem value="BAN_CLIENT">{t('admin.reports.actions.BAN_CLIENT')}</MenuItem>
                <MenuItem value="BAN_MASTER">{t('admin.reports.actions.BAN_MASTER')}</MenuItem>
                <MenuItem value="BAN_IP">{t('admin.reports.actions.BAN_IP')}</MenuItem>
                <MenuItem value="WARNING_CLIENT">{t('admin.reports.actions.WARNING_CLIENT')}</MenuItem>
                <MenuItem value="WARNING_MASTER">{t('admin.reports.actions.WARNING_MASTER')}</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              multiline
              rows={3}
              label={t('admin.reports.notes')}
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              sx={{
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
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            borderRadius: 2,
            px: 2,
            '&:hover': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
            },
          }}
        >
          {t('common.cancel')}
        </Button>
        <Button
          variant="contained"
          onClick={onUpdateStatus}
          disabled={isLoading || !action}
          sx={{
            bgcolor: action === 'REJECTED' ? '#DC143C' : isDark ? '#27AE60' : '#2ECC71',
            color: '#fff',
            fontWeight: 600,
            borderRadius: 2,
            px: 3,
            boxShadow:
              action === 'REJECTED'
                ? '0 4px 16px rgba(220, 20, 60, 0.4)'
                : '0 4px 16px rgba(39, 174, 96, 0.4)',
            '&:hover': {
              bgcolor: action === 'REJECTED' ? '#B0122E' : '#229954',
            },
          }}
        >
          {isLoading
            ? t('common.loading')
            : action === 'REJECTED'
              ? t('admin.reports.reject')
              : t('admin.reports.resolve')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
