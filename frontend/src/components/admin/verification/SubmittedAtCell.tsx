import { Typography } from '@mui/material';
import type { SubmittedAtCellProps } from '@/types/admin';
import { formatDateTimeString } from '@/utils/date';

export type { SubmittedAtCellProps };

export default function SubmittedAtCell({ submittedAt }: SubmittedAtCellProps) {
  return (
    <Typography variant="body2" color="text.secondary">
      {submittedAt ? formatDateTimeString(submittedAt) : '—'}
    </Typography>
  );
}
