import { useTranslation } from 'react-i18next';
import { Star, User, Phone, MessageSquare } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { StatusChip } from '@/components/ui/StatusChip';
import { mediaUrl } from '@/utils/media';
import { formatDateTimeLong, getLocaleFromLanguage } from '@/utils/date';

interface LeadDetailsDialogProps {
  open: boolean;
  lead: any;
  onClose: () => void;
}

export default function LeadDetailsDialog({ open, lead, onClose }: LeadDetailsDialogProps) {
  const { i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);

  if (!lead) return null;

  const avatarPath = lead.master?.avatarFile?.path;
  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : lead.master?.avatarUrl;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-md sm:max-w-lg md:max-w-2xl gap-0 p-0 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200"
        onPointerDownOutside={onClose}
        onEscapeKeyDown={onClose}
      >
        <DialogHeader className="flex flex-row items-center justify-between gap-4 px-6 pt-6 pb-2">
          <div className="flex items-center gap-3">
            <DialogTitle className="text-xl font-semibold">Lead Details</DialogTitle>
            {lead.isPremium && (
              <Badge className="bg-amber-500 hover:bg-amber-500 text-white gap-1">
                <Star className="size-4" />
                Premium
              </Badge>
            )}
          </div>
        </DialogHeader>
        <div className="px-6 pb-6 space-y-4">
          <div className="flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-300 delay-75 fill-mode-backwards">
            <StatusChip kind="lead" value={String(lead.status ?? '')} />
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-100 fill-mode-backwards">
            <p className="text-sm font-semibold text-foreground mb-3">Client Information</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-start gap-2">
                <User className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-muted-foreground text-xs">Name</p>
                  <p className="font-medium">{lead.clientName || lead.name || '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-muted-foreground text-xs">Phone</p>
                  <p className="font-medium">{lead.clientPhone || lead.phone || '—'}</p>
                </div>
              </div>
            </div>
          </div>

          {lead.master && (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-150 fill-mode-backwards">
              <p className="text-sm font-semibold text-foreground mb-3">Master Information</p>
              <div className="flex items-center gap-3">
                <Avatar className="size-14 rounded-lg border-2 border-border bg-gradient-to-br from-primary to-primary/80 text-lg font-semibold">
                  <AvatarImage src={avatarUrl} className="object-cover" />
                  <AvatarFallback>{lead.master.user?.firstName?.[0]?.toUpperCase() || 'M'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {`${lead.master.user?.firstName || ''} ${lead.master.user?.lastName || ''}`.trim() || '—'}
                  </p>
                  {lead.master.category && (
                    <p className="text-sm text-muted-foreground truncate">{lead.master.category.name}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {lead.message && (
            <div className="rounded-xl border bg-muted/30 p-4 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-200 fill-mode-backwards">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="size-5 text-primary" />
                <p className="text-sm font-semibold text-foreground">Message</p>
              </div>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {lead.message}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-250 fill-mode-backwards">
              <p className="text-muted-foreground text-xs mb-0.5">Created</p>
              <p className="text-sm font-semibold">
                {lead.createdAt ? formatDateTimeLong(lead.createdAt, locale) : '—'}
              </p>
            </div>
            {lead.updatedAt && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-250 fill-mode-backwards">
                <p className="text-muted-foreground text-xs mb-0.5">Updated</p>
                <p className="text-sm font-semibold">{formatDateTimeLong(lead.updatedAt, locale)}</p>
              </div>
            )}
          </div>
        </div>
        <Separator />
        <DialogFooter className="px-6 py-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
