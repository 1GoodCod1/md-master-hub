import { CheckCircle, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface ActionsCellProps {
  user: any;
  onVerify: (user: any) => void;
  onBan: (user: any) => void;
}

export default function ActionsCell({ user, onVerify, onBan }: ActionsCellProps) {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className={
                user.isVerified
                  ? 'text-emerald-600 border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20'
                  : 'text-muted-foreground'
              }
              onClick={(e) => {
                e.stopPropagation();
                onVerify(user);
              }}
            >
              <CheckCircle className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{user.isVerified ? 'Unverify user' : 'Verify user'}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className={
                user.isBanned
                  ? 'text-destructive border-destructive/30 bg-destructive/10 hover:bg-destructive/20'
                  : 'text-muted-foreground'
              }
              onClick={(e) => {
                e.stopPropagation();
                onBan(user);
              }}
            >
              <Ban className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{user.isBanned ? 'Unban user' : 'Ban user'}</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
