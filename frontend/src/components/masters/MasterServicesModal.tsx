import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ListChecks } from 'lucide-react';
import type { TFunction } from 'i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

type PriceType = 'FIXED' | 'NEGOTIABLE';
type Currency = 'MDL' | 'EUR' | 'USD';

export type MasterServiceItem = {
  title: string;
  priceType: PriceType;
  price?: number | null;
  currency?: Currency | null;
};

interface MasterServicesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  services: MasterServiceItem[];
}

function formatPrice(item: MasterServiceItem, t: TFunction) {
  if (item.priceType !== 'FIXED') return t('masterDetails.negotiable', { defaultValue: 'Negotiable' });
  const price = typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : null;
  const currency = item.currency ?? 'MDL';
  if (price === null) return `${t('masterDetails.fixedPrice', { defaultValue: 'Fixed price' })} · ${currency}`;
  return `${price.toLocaleString()} ${currency}`;
}

export function MasterServicesModal({ open, onOpenChange, services }: MasterServicesModalProps) {
  const { t } = useTranslation();

  const items = useMemo(() => {
    return (Array.isArray(services) ? services : [])
      .filter((s) => s && typeof s.title === 'string' && s.title.trim().length > 0)
      .map((s) => ({
        title: s.title.trim(),
        priceType: s.priceType === 'FIXED' ? ('FIXED' as const) : ('NEGOTIABLE' as const),
        price: typeof s.price === 'number' ? s.price : null,
        currency: s.currency === 'EUR' || s.currency === 'USD' || s.currency === 'MDL' ? s.currency : 'MDL',
      }));
  }, [services]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ListChecks className="size-5" />
            {t('masterDetails.servicesAndPrices')}
          </DialogTitle>
        </DialogHeader>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('masterDetails.noServices')}</p>
        ) : (
          <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1">
            {items.map((s, idx) => (
              <div
                key={`${s.title}-${idx}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 p-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold leading-tight break-words">{s.title}</p>
                </div>
                <Badge variant={s.priceType === 'FIXED' ? 'default' : 'outline'} className="shrink-0">
                  {formatPrice(s, t)}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

