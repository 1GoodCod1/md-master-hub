import { Typography } from '@mui/material';

interface DocumentNumberCellProps {
  documentNumber: string | undefined;
}

export default function DocumentNumberCell({ documentNumber }: DocumentNumberCellProps) {
  return (
    <Typography variant="body2">
      {documentNumber || '-'}
    </Typography>
  );
}
