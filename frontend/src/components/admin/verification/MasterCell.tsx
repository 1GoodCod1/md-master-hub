import { Typography } from '@mui/material';

interface MasterCellProps {
  master: any;
}

export default function MasterCell({ master }: MasterCellProps) {
  const name = master?.firstName && master?.lastName 
    ? `${master.firstName} ${master.lastName}` 
    : 'N/A';
  return <Typography variant="body2">{name}</Typography>;
}
