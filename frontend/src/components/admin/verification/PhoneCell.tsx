import { Typography } from '@mui/material';

interface PhoneCellProps {
  phone: string | undefined;
}

export default function PhoneCell({ phone }: PhoneCellProps) {
  return (
    <Typography variant="body2">
      {phone || '-'}
    </Typography>
  );
}
