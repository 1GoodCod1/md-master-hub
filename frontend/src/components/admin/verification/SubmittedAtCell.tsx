import { Typography } from '@mui/material';

interface SubmittedAtCellProps {
  submittedAt: string | undefined;
}

export default function SubmittedAtCell({ submittedAt }: SubmittedAtCellProps) {
  const date = submittedAt ? new Date(submittedAt) : null;
  return (
    <Typography variant="body2" color="text.secondary">
      {date ? date.toLocaleString() : '-'}
    </Typography>
  );
}
