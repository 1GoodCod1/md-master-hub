import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  IconButton,
  Chip,
  Grid,
  useTheme,
} from '@mui/material';
import SecurityIcon from '@mui/icons-material/Security';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import DescriptionIcon from '@mui/icons-material/Description';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DevicesIcon from '@mui/icons-material/Devices';
import { SlideTransition } from '@/components/admin/users/SlideTransition';

interface AuditLogDetailsDialogProps {
  open: boolean;
  log: any;
  onClose: () => void;
}

export default function AuditLogDetailsDialog({
  open,
  log,
  onClose,
}: AuditLogDetailsDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!log) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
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
              background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
              boxShadow: '0 3px 10px rgba(74, 144, 226, 0.4)',
            }}
          >
            <SecurityIcon sx={{ fontSize: 24, color: '#fff' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Audit Log Details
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
        <Stack spacing={3}>
          {/* Action and Entity */}
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
            <Chip
              label={log.action || 'UNKNOWN'}
              sx={{
                bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                color: isDark ? '#6BB6FF' : '#4A90E2',
                fontWeight: 600,
                fontSize: '0.9rem',
                height: 36,
                px: 2,
              }}
            />
            <Chip
              label={log.entity || 'UNKNOWN'}
              sx={{
                bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.1)',
                color: isDark ? '#BA68C8' : '#9C27B0',
                fontWeight: 600,
                fontSize: '0.9rem',
                height: 36,
                px: 2,
              }}
            />
          </Stack>

          {/* Actor Information */}
          {log.actorId && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                <PersonIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Actor
                </Typography>
              </Stack>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', ml: 4.5 }}>
                {log.actorId}
              </Typography>
            </Box>
          )}

          {/* Entity Details */}
          {log.entityId && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(123, 44, 191, 0.2)' : 'rgba(106, 76, 147, 0.2)',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                <DescriptionIcon sx={{ fontSize: 20, color: isDark ? '#BA68C8' : '#9C27B0' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Entity ID
                </Typography>
              </Stack>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', ml: 4.5 }}>
                {log.entityId}
              </Typography>
            </Box>
          )}

          {/* IP and User Agent */}
          <Grid container spacing={2}>
            {log.ip && (
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="caption" color="text.secondary">
                      IP Address
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace', ml: 3.5 }}>
                    {log.ip}
                  </Typography>
                </Box>
              </Grid>
            )}
            {log.ua && (
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                    <DevicesIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="caption" color="text.secondary">
                      User Agent
                    </Typography>
                  </Stack>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 500, 
                      fontSize: '0.75rem',
                      ml: 3.5,
                      wordBreak: 'break-word',
                    }}
                  >
                    {log.ua}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>

          {/* Timestamp */}
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Created At
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {log.createdAt 
                ? new Date(log.createdAt).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })
                : '—'}
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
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
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
