import { FormControlLabel, Switch } from '@mui/material';

interface ActiveCellProps {
  id: string;
  checked: boolean;
  onToggle: (id: string) => void;
}

export default function ActiveCell({ id, checked, onToggle }: ActiveCellProps) {
  if (!id) return <span />;
  return (
    <FormControlLabel
      control={<Switch checked={checked} onChange={() => onToggle(id)} />}
      label=""
    />
  );
}
