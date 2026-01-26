import { Stack, Button, Divider } from '@mui/material';

interface BulkActionsProps {
  bulkIdsLength: number;
  onCreate: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

export default function BulkActions({ bulkIdsLength, onCreate, onToggle, onDelete }: BulkActionsProps) {
  return (
    <Stack direction="row" gap={1} flexWrap="wrap">
      <Button variant="contained" onClick={onCreate}>
        Create
      </Button>
      <Divider flexItem orientation="vertical" sx={{ display: { xs: 'none', sm: 'block' } }} />
      <Button onClick={onToggle} disabled={!bulkIdsLength}>
        Toggle selected
      </Button>
      <Button color="error" onClick={onDelete} disabled={!bulkIdsLength}>
        Delete selected
      </Button>
    </Stack>
  );
}
