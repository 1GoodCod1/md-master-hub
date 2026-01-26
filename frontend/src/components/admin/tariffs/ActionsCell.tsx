import { Stack, Button } from '@mui/material';

interface ActionsCellProps {
  id: string;
  name: string | undefined;
  onEdit: (row: any) => void;
  onDelete: (id: string, name?: string) => void;
  row: any;
}

export default function ActionsCell({ id, name, onEdit, onDelete, row }: ActionsCellProps) {
  if (!id) return <span />;
  
  return (
    <Stack direction="row" gap={1}>
      <Button size="small" onClick={() => onEdit(row)}>
        Edit
      </Button>
      <Button
        size="small"
        color="error"
        onClick={() => onDelete(id, name)}
      >
        Delete
      </Button>
    </Stack>
  );
}
