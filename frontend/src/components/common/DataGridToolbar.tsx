import { RefreshCw, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface DataGridToolbarProps {
  onRefresh?: () => void;
  onExport?: () => void;
  exportDisabled?: boolean;
  quickFilterValue?: string;
  onQuickFilterChange?: (value: string) => void;
  quickFilterPlaceholder?: string;
}

export function DataGridToolbar({
  onRefresh,
  onExport,
  exportDisabled,
  quickFilterValue = '',
  onQuickFilterChange,
  quickFilterPlaceholder = 'Search…',
}: DataGridToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 p-2 border-b border-border bg-muted/30 rounded-t-lg">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {onQuickFilterChange && (
          <Input
            placeholder={quickFilterPlaceholder}
            value={quickFilterValue}
            onChange={(e) => onQuickFilterChange(e.target.value)}
            className="max-w-xs h-8"
          />
        )}
      </div>
      <div className="flex items-center gap-2">
        {onExport != null && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExport}
            disabled={exportDisabled}
            className="gap-1.5"
          >
            <Download className="size-4" />
            Export
          </Button>
        )}
        {onRefresh && (
          <Button type="button" variant="outline" size="sm" onClick={onRefresh} className="gap-1.5">
            <RefreshCw className="size-4" />
            Refresh
          </Button>
        )}
      </div>
    </div>
  );
}
