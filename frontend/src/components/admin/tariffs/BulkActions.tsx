import { useTranslation } from 'react-i18next';
import { Stack, Button, Divider, Typography } from '@mui/material';

interface BulkActionsProps {
  bulkIdsLength: number;
  onCreate: () => void;
  onBulkDelete: () => void;
}

export default function BulkActions({
  bulkIdsLength,
  onCreate,
  onBulkDelete,
}: BulkActionsProps) {
  const { t } = useTranslation();
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      gap={1}
      alignItems={{ sm: 'center' }}
      justifyContent="space-between"
    >
      <Typography variant="subtitle1">{t('admin.tariffs.list')}</Typography>
      <Stack direction="row" gap={1} flexWrap="wrap">
        <Button variant="contained" onClick={onCreate}>
          {t('admin.tariffs.create')}
        </Button>
        <Divider flexItem orientation="vertical" sx={{ display: { xs: 'none', sm: 'block' } }} />
        <Button color="error" onClick={onBulkDelete} disabled={!bulkIdsLength}>
          {t('admin.tariffs.bulkDelete')}
        </Button>
      </Stack>
    </Stack>
  );
}
