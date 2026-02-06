import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface BulkActionsProps {
  bulkIdsLength: number;
  onCreate: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

export default function BulkActions({ bulkIdsLength, onCreate, onToggle, onDelete }: BulkActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={onCreate}>Create</Button>
      <Separator orientation="vertical" className="hidden h-6 sm:block" />
      <Button variant="outline" onClick={onToggle} disabled={!bulkIdsLength}>
        Toggle selected
      </Button>
      <Button variant="destructive" onClick={onDelete} disabled={!bulkIdsLength}>
        Delete selected
      </Button>
    </div>
  );
}
