import { Typography } from '@mui/material';

interface EmailCellProps {
  email: string | undefined;
}

export default function EmailCell({ email }: EmailCellProps) {
  return (
    <Typography variant="body2" color="text.secondary">
      {email || '-'}
    </Typography>
  );
}
