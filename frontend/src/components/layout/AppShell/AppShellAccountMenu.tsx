import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Role } from './types';

type Props = {
  role: Role | null;
  onLogout: () => void;
};

export function AppShellAccountMenu({ role, onLogout }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={2} />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{t('common.account')}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-52">
        {role === 'MASTER' && (
          <DropdownMenuItem onClick={() => navigate('/dashboard')}>
            <LayoutDashboard className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
            {t('nav.dashboard')}
          </DropdownMenuItem>
        )}
        {role === 'CLIENT' && (
          <DropdownMenuItem onClick={() => navigate('/client-dashboard')}>
            <LayoutDashboard className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
            {t('nav.clientDashboard')}
          </DropdownMenuItem>
        )}
        {role === 'ADMIN' && (
          <DropdownMenuItem onClick={() => navigate('/admin')}>
            <Shield className="mr-2 h-4 w-4 shrink-0" strokeWidth={2} />
            {t('nav.admin')}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          {t('common.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
