import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export function LoadingState({ label, fullScreen }: { label?: string; fullScreen?: boolean }) {
  const { t } = useTranslation();
  
  if (fullScreen) {
    return (
      <Box sx={{
        display: 'flex',
        gap: 2,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        bgcolor: 'background.default',
        transition: 'background-color 0.3s ease'
      }}>
        <CircularProgress />
        {label && <Typography>{label}</Typography>}
      </Box>
    );
  }
  
  return (
    <Box display="flex" gap={2} alignItems="center" justifyContent="center" py={4}>
      <CircularProgress />
      <Typography>{label ?? t('common.loading')}</Typography>
    </Box>
  );
}

export function ErrorState({ error, onRetry }: { error?: any; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <Box py={4} textAlign="center">
      <Typography color="error" mb={2}>{t('common.error')}</Typography>
      <Typography variant="body2" sx={{ opacity: 0.8, mb: 2 }}>
        {typeof error === 'string' ? error : JSON.stringify(error)}
      </Typography>
      {onRetry && <Button variant="contained" onClick={onRetry}>{t('common.retry')}</Button>}
    </Box>
  );
}
