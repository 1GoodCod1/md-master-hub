import { Button } from '@/components/ui/button';

interface ActionsCellProps {
  id: string;
  name?: string;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ActionsCell({ id, name: _name, onEdit, onDelete }: ActionsCellProps) {
  if (!id) return <span />;
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={onEdit}>
        Edit
      </Button>
      <Button variant="destructive" size="sm" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}
