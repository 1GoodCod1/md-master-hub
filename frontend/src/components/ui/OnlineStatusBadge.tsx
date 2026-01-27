import { Box, Chip, Tooltip, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

interface OnlineStatusBadgeProps {
  isOnline?: boolean;
  lastActivityAt?: string | Date | null;
  variant?: 'chip' | 'dot' | 'text';
  size?: 'small' | 'medium';
  showLabel?: boolean;
}

export function OnlineStatusBadge({
  isOnline = false,
  lastActivityAt,
  variant = 'chip',
  size = 'small',
  showLabel = true,
}: OnlineStatusBadgeProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Определяем, был ли мастер активен в последние 15 минут
  const isRecentlyActive = lastActivityAt 
    ? (new Date().getTime() - new Date(lastActivityAt).getTime()) < 15 * 60 * 1000
    : false;

  const effectiveOnline = isOnline && isRecentlyActive;

  const getStatusText = () => {
    if (effectiveOnline) {
      return t('master.status.online', { defaultValue: 'Онлайн' });
    }
    if (isRecentlyActive) {
      return t('master.status.recentlyActive', { defaultValue: 'Был недавно' });
    }
    return t('master.status.offline', { defaultValue: 'Не в сети' });
  };

  const getTooltipText = () => {
    if (effectiveOnline) {
      return t('master.status.onlineTooltip', { 
        defaultValue: 'Мастер сейчас онлайн и может быстро ответить' 
      });
    }
    if (isRecentlyActive && lastActivityAt) {
      const minutes = Math.floor((new Date().getTime() - new Date(lastActivityAt).getTime()) / 60000);
      return t('master.status.recentlyActiveTooltip', { 
        defaultValue: `Был активен ${minutes} мин. назад`,
        minutes 
      });
    }
    return t('master.status.offlineTooltip', { 
      defaultValue: 'Мастер не в сети' 
    });
  };

  const getColor = () => {
    if (effectiveOnline) return isDark ? '#4ade80' : '#22c55e'; // green
    if (isRecentlyActive) return isDark ? '#fbbf24' : '#f59e0b'; // amber
    return isDark ? '#9ca3af' : '#6b7280'; // gray
  };

  if (variant === 'dot') {
    return (
      <Tooltip title={getTooltipText()} arrow>
        <Box
          sx={{
            width: size === 'small' ? 8 : 10,
            height: size === 'small' ? 8 : 10,
            borderRadius: '50%',
            bgcolor: getColor(),
            boxShadow: effectiveOnline ? `0 0 8px ${getColor()}` : 'none',
            animation: effectiveOnline ? 'pulse 2s infinite' : 'none',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.6 },
            },
          }}
        />
      </Tooltip>
    );
  }

  if (variant === 'text') {
    return (
      <Tooltip title={getTooltipText()} arrow>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: getColor(),
            fontSize: size === 'small' ? '0.75rem' : '0.875rem',
            fontWeight: 500,
          }}
        >
          <FiberManualRecordIcon 
            sx={{ 
              fontSize: size === 'small' ? 10 : 12,
              animation: effectiveOnline ? 'pulse 2s infinite' : 'none',
              '@keyframes pulse': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.6 },
              },
            }} 
          />
          {showLabel && getStatusText()}
        </Box>
      </Tooltip>
    );
  }

  // Default: chip variant
  return (
    <Tooltip title={getTooltipText()} arrow>
      <Chip
        size={size}
        icon={
          <FiberManualRecordIcon 
            sx={{ 
              fontSize: size === 'small' ? 10 : 12,
              color: `${getColor()} !important`,
              animation: effectiveOnline ? 'pulse 2s infinite' : 'none',
              '@keyframes pulse': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.6 },
              },
            }} 
          />
        }
        label={showLabel ? getStatusText() : ''}
        sx={{
          bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
          color: getColor(),
          fontWeight: 600,
          fontSize: size === 'small' ? '0.7rem' : '0.75rem',
          height: size === 'small' ? 20 : 24,
          border: `1px solid ${getColor()}`,
          '& .MuiChip-label': {
            px: showLabel ? 1 : 0.5,
          },
        }}
      />
    </Tooltip>
  );
}
