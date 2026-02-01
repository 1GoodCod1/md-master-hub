import { useState } from 'react';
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
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import PeopleIcon from '@mui/icons-material/People';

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
  const [status, setStatus] = useState(currentStatus);
  const [maxLeads, setMaxLeads] = useState(maxActiveLeads);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleStatusChange = async (newStatus: 'AVAILABLE' | 'BUSY' | 'OFFLINE') => {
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

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'AVAILABLE':
        return 'success';
      case 'BUSY':
        return 'warning';
      case 'OFFLINE':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (s: string) => {
    switch (s) {
      case 'AVAILABLE':
        return <CheckCircleIcon />;
      case 'BUSY':
        return <BlockIcon />;
      case 'OFFLINE':
        return <PowerSettingsNewIcon />;
      default:
        return null;
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 2 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h6" gutterBottom>
            {t('dashboard.availabilityControl.title', 'Availability Status')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('dashboard.availabilityControl.description', 'Control when you can receive leads')}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success">
            {t('dashboard.availabilityControl.success', 'Status updated successfully')}
          </Alert>
        )}

        <Box>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
            {t('dashboard.availabilityControl.currentStatus', 'Current Status')}:
          </Typography>
          <Chip
            label={status}
            color={getStatusColor(status) as any}
            icon={getStatusIcon(status) as any}
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <ToggleButtonGroup
          value={status}
          exclusive
          onChange={(_, value) => value && handleStatusChange(value)}
          fullWidth
          disabled={isUpdating}
          sx={{ mt: 2 }}
        >
          <ToggleButton value="AVAILABLE" color="success">
            <CheckCircleIcon sx={{ mr: 1 }} />
            {t('dashboard.availabilityControl.available', 'Available')}
          </ToggleButton>
          <ToggleButton value="BUSY" color="warning">
            <BlockIcon sx={{ mr: 1 }} />
            {t('dashboard.availabilityControl.busy', 'Busy')}
          </ToggleButton>
          <ToggleButton value="OFFLINE" color="error">
            <PowerSettingsNewIcon sx={{ mr: 1 }} />
            {t('dashboard.availabilityControl.offline', 'Offline')}
          </ToggleButton>
        </ToggleButtonGroup>

        <Box>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
            <PeopleIcon sx={{ fontSize: 16, verticalAlign: 'middle', mr: 0.5 }} />
            {t('dashboard.availabilityControl.activeLeads', 'Active Leads')}: {currentActiveLeads} / {maxLeads}
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              type="number"
              label={t('dashboard.availabilityControl.maxLeads', 'Max Active Leads')}
              value={maxLeads}
              onChange={handleMaxLeadsChange}
              disabled={isUpdating}
              inputProps={{ min: 1, max: 50 }}
              size="small"
              sx={{ flexGrow: 1 }}
              helperText={t('dashboard.availabilityControl.maxLeadsHelp', 'Maximum number of leads you can handle at once (1-50)')}
            />
            <Button
              variant="outlined"
              onClick={() => handleUpdate(status, maxLeads)}
              disabled={isUpdating || maxLeads === maxActiveLeads}
            >
              {t('dashboard.availabilityControl.updateLimit', 'Update')}
            </Button>
          </Stack>
        </Box>

        {status === 'BUSY' && (
          <Alert severity="info">
            {t('dashboard.availabilityControl.busyInfo', 'You are marked as BUSY. Clients cannot send you new leads.')}
          </Alert>
        )}

        {currentActiveLeads >= maxLeads && status === 'AVAILABLE' && (
          <Alert severity="warning">
            {t('dashboard.availabilityControl.limitReached', 'You have reached your active leads limit. Status will automatically change to BUSY.')}
          </Alert>
        )}
      </Stack>
    </Paper>
  );
}
