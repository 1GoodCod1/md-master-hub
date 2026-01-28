import { Stack, Button } from '@mui/material';

interface ActionsCellProps {
  id: string;
  name?: string;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ActionsCell({ id, name: _name, onEdit, onDelete }: ActionsCellProps) {
  if (!id) return <span />;
  return (
    <Stack direction="row" gap={1}>
      <Button size="small" onClick={onEdit}>
        Edit
      </Button>
      <Button size="small" color="error" onClick={onDelete}>
        Delete
      </Button>
    </Stack>
  );
}
