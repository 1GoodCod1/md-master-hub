import { Badge } from '@/components/ui/badge';

interface TariffCellProps {
  payment: any;
}

export default function TariffCell({ payment }: TariffCellProps) {
  const tariff = payment?.tariffType || payment?.plan || payment?.type || 'BASIC';
  const tariffUpper = String(tariff).toUpperCase();

  const variant =
    tariffUpper === 'VIP' ? 'destructive' : tariffUpper === 'PREMIUM' ? 'secondary' : 'outline';

  return (
    <Badge variant={variant} className="font-semibold text-xs h-8 px-2">
      {tariffUpper}
    </Badge>
  );
}
