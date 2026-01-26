import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  Avatar,
  useTheme,
} from '@mui/material';
import PendingIcon from '@mui/icons-material/Pending';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import { mediaUrl } from '@/utils/media';
import { getRoleGradient, getRoleColor } from '@/utils/userUtils';
import { SlideTransition } from './SlideTransition';

interface ConfirmationDialogProps {
  open: boolean;
  action: 'verify' | 'ban' | null;
  user: any;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmationDialog({
  open,
  action,
  user,
  onClose,
  onConfirm,
}: ConfirmationDialogProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!action || !user) return null;

  const avatarUrl =
    user?.avatarFile?.path
      ? mediaUrl(user.avatarFile.path)
      : user?.masterProfile?.avatarFile?.path
      ? mediaUrl(user.masterProfile.avatarFile.path)
      : user?.avatarUrl;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={SlideTransition}
      keepMounted
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          borderRadius: 3,
          boxShadow: isDark
            ? '0 8px 32px rgba(0, 0, 0, 0.6)'
            : '0 8px 32px rgba(0, 0, 0, 0.15)',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          pb: 2,
          pt: 3,
          px: 3,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              action === 'verify'
                ? user?.isVerified
                  ? 'linear-gradient(135deg, #F39C12 0%, #D68910 100%)'
                  : 'linear-gradient(135deg, #27AE60 0%, #229954 100%)'
                : user?.isBanned
                ? 'linear-gradient(135deg, #27AE60 0%, #229954 100%)'
                : 'linear-gradient(135deg, #DC143C 0%, #B0122E 100%)',
            boxShadow:
              action === 'verify'
                ? user?.isVerified
                  ? '0 4px 16px rgba(243, 156, 18, 0.4)'
                  : '0 4px 16px rgba(39, 174, 96, 0.4)'
                : user?.isBanned
                ? '0 4px 16px rgba(39, 174, 96, 0.4)'
                : '0 4px 16px rgba(220, 20, 60, 0.5)',
          }}
        >
          {action === 'verify' ? (
            user?.isVerified ? (
              <PendingIcon sx={{ fontSize: 32, color: '#fff' }} />
            ) : (
              <VerifiedUserIcon sx={{ fontSize: 32, color: '#fff' }} />
            )
          ) : user?.isBanned ? (
            <CheckCircleIcon sx={{ fontSize: 32, color: '#fff' }} />
          ) : (
            <BlockIcon sx={{ fontSize: 32, color: '#fff' }} />
          )}
        </Box>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
            {action === 'verify'
              ? user?.isVerified
                ? 'Unverify User'
                : 'Verify User'
              : user?.isBanned
              ? 'Unban User'
              : 'Ban User'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please confirm your action
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, pb: 2 }}>
        <Box
          sx={{
            p: 2.5,
            borderRadius: 2,
            bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar
                src={avatarUrl}
                sx={{
                  width: 48,
                  height: 48,
                  background: getRoleGradient(user?.role, isDark) || getRoleColor(user?.role, isDark),
                  fontSize: '1.2rem',
                  fontWeight: 600,
                  borderRadius: 2,
                }}
              >
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {user?.masterProfile?.firstName && user?.masterProfile?.lastName
                    ? `${user.masterProfile.firstName} ${user.masterProfile.lastName}`
                    : user?.email || '—'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
            </Stack>

            <Box
              sx={{
                mt: 1,
                p: 2,
                borderRadius: 1.5,
                bgcolor:
                  action === 'verify'
                    ? user?.isVerified
                      ? isDark
                        ? 'rgba(243, 156, 18, 0.1)'
                        : 'rgba(243, 156, 18, 0.08)'
                      : isDark
                      ? 'rgba(39, 174, 96, 0.1)'
                      : 'rgba(39, 174, 96, 0.08)'
                    : user?.isBanned
                    ? isDark
                      ? 'rgba(39, 174, 96, 0.1)'
                      : 'rgba(39, 174, 96, 0.08)'
                    : isDark
                    ? 'rgba(220, 20, 60, 0.1)'
                    : 'rgba(220, 20, 60, 0.08)',
                border: '1px solid',
                borderColor:
                  action === 'verify'
                    ? user?.isVerified
                      ? 'rgba(243, 156, 18, 0.3)'
                      : 'rgba(39, 174, 96, 0.3)'
                    : user?.isBanned
                    ? 'rgba(39, 174, 96, 0.3)'
                    : 'rgba(220, 20, 60, 0.3)',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                {action === 'verify'
                  ? user?.isVerified
                    ? '⚠️ This will remove verification status from this user. They will need to be verified again.'
                    : '✅ This will verify the user and grant them full access to the platform.'
                  : user?.isBanned
                  ? '✅ This will unban the user and restore their access to the platform.'
                  : '⚠️ This will ban the user and prevent them from accessing the platform.'}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1.5 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            borderRadius: 2,
            px: 3,
            py: 1,
            fontWeight: 600,
            '&:hover': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
              bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
            },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          sx={{
            bgcolor:
              action === 'verify'
                ? user?.isVerified
                  ? '#F39C12'
                  : '#27AE60'
                : user?.isBanned
                ? '#27AE60'
                : '#DC143C',
            color: '#fff',
            borderRadius: 2,
            px: 3,
            py: 1,
            fontWeight: 600,
            boxShadow:
              action === 'verify'
                ? user?.isVerified
                  ? '0 4px 16px rgba(243, 156, 18, 0.4)'
                  : '0 4px 16px rgba(39, 174, 96, 0.4)'
                : user?.isBanned
                ? '0 4px 16px rgba(39, 174, 96, 0.4)'
                : '0 4px 16px rgba(220, 20, 60, 0.5)',
            '&:hover': {
              bgcolor:
                action === 'verify'
                  ? user?.isVerified
                    ? '#D68910'
                    : '#229954'
                  : user?.isBanned
                  ? '#229954'
                  : '#B0122E',
              boxShadow:
                action === 'verify'
                  ? user?.isVerified
                    ? '0 6px 20px rgba(243, 156, 18, 0.5)'
                    : '0 6px 20px rgba(39, 174, 96, 0.5)'
                  : user?.isBanned
                  ? '0 6px 20px rgba(39, 174, 96, 0.5)'
                  : '0 6px 20px rgba(220, 20, 60, 0.6)',
              transform: 'translateY(-2px)',
            },
          }}
        >
          {action === 'verify'
            ? user?.isVerified
              ? 'Yes, Unverify'
              : 'Yes, Verify'
            : user?.isBanned
            ? 'Yes, Unban'
            : 'Yes, Ban'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
