import { Chip } from '@mui/material';

interface TypeCellProps {
  type: string | undefined;
}

export default function TypeCell({ type }: TypeCellProps) {
  const color = type === 'VIP' ? 'error' : type === 'PREMIUM' ? 'warning' : 'default';
  return <Chip label={type} color={color} size="small" />;
}
