import { Chip } from '@mui/material';

interface ActiveCellProps {
  isActive: boolean | undefined;
}

export default function ActiveCell({ isActive }: ActiveCellProps) {
  const checked = Boolean(isActive);
  return (
    <Chip
      label={checked ? 'Active' : 'Inactive'}
      color={checked ? 'success' : 'default'}
      size="small"
    />
  );
}
