import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  Button,
  Alert,
  Box,
  Chip,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import PeopleIcon from '@mui/icons-material/People';

type AvailabilityStatus = 'AVAILABLE' | 'BUSY';

interface AvailabilityControlProps {
  currentStatus: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  maxActiveLeads: number;
  currentActiveLeads: number;
  onUpdate: (status: string, maxLeads?: number) => Promise<void>;
}

export function AvailabilityControl({
  currentStatus,
  maxActiveLeads,
  currentActiveLeads,
  onUpdate,
}: AvailabilityControlProps) {
  const { t } = useTranslation();
  const displayStatus = currentStatus === 'OFFLINE' ? 'BUSY' : currentStatus;
  const [status, setStatus] = useState<AvailabilityStatus>(displayStatus);

  useEffect(() => {
    setStatus(displayStatus);
  }, [displayStatus]);
  const [maxLeads, setMaxLeads] = useState(maxActiveLeads);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleStatusChange = async (newStatus: AvailabilityStatus) => {
    if (!newStatus) return;
    setStatus(newStatus);
    await handleUpdate(newStatus, maxLeads);
  };

  const handleMaxLeadsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 1 && value <= 50) {
      setMaxLeads(value);
    }
  };

  const handleUpdate = async (newStatus?: string, newMaxLeads?: number) => {
    setIsUpdating(true);
    setError(null);
    setSuccess(false);

    try {
      await onUpdate(newStatus || status, newMaxLeads || maxLeads);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.data?.message || 'Failed to update availability status');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (s: string) => (s === 'AVAILABLE' ? 'success' : 'warning');
  const getStatusIcon = (s: string) => (s === 'AVAILABLE' ? <CheckCircleIcon /> : <BlockIcon />);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Stack spacing={2}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, rowGap: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t('dashboard.availabilityControl.title', 'Availability Status')}
          </Typography>
          <Chip
            size="small"
            label={status}
            color={getStatusColor(status) as any}
            icon={getStatusIcon(status) as any}
            sx={{ fontWeight: 600 }}
          />
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ py: 0.5 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ py: 0.5 }}>
            {t('dashboard.availabilityControl.success', 'Status updated successfully')}
          </Alert>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} flexWrap="wrap">
          <ToggleButtonGroup
            value={status}
            exclusive
            onChange={(_, value) => value && handleStatusChange(value)}
            size="small"
            disabled={isUpdating}
          >
            <ToggleButton value="AVAILABLE" color="success">
              <CheckCircleIcon sx={{ mr: 0.5, fontSize: 18 }} />
              {t('dashboard.availabilityControl.available', 'Available')}
            </ToggleButton>
            <ToggleButton value="BUSY" color="warning">
              <BlockIcon sx={{ mr: 0.5, fontSize: 18 }} />
              {t('dashboard.availabilityControl.busy', 'Busy')}
            </ToggleButton>
          </ToggleButtonGroup>

          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
            <PeopleIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {currentActiveLeads} / {maxLeads}
            </Typography>
            <TextField
              type="number"
              size="small"
              value={maxLeads}
              onChange={handleMaxLeadsChange}
              disabled={isUpdating}
              inputProps={{ min: 1, max: 50 }}
              sx={{ width: 72 }}
            />
            <Button
              variant="outlined"
              size="small"
              onClick={() => handleUpdate(status, maxLeads)}
              disabled={isUpdating || maxLeads === maxActiveLeads}
            >
              {t('dashboard.availabilityControl.updateLimit', 'Update')}
            </Button>
          </Stack>
        </Stack>

        {(status === 'BUSY' || (currentActiveLeads >= maxLeads && status === 'AVAILABLE')) && (
          <Alert severity={status === 'BUSY' ? 'info' : 'warning'} sx={{ py: 0.5 }}>
            {status === 'BUSY'
              ? t('dashboard.availabilityControl.busyInfo', 'You are marked as BUSY. Clients cannot send you new leads.')
              : t('dashboard.availabilityControl.limitReached', 'You have reached your active leads limit. Status will automatically change to BUSY.')}
          </Alert>
        )}
      </Stack>
    </Paper>
  );
}
