import { Typography } from '@mui/material';

interface DocumentTypeCellProps {
  documentType: string | undefined;
}

export default function DocumentTypeCell({ documentType }: DocumentTypeCellProps) {
  return (
    <Typography variant="body2">
      {documentType || '-'}
    </Typography>
  );
}
