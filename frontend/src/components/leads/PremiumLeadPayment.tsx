import React, { useState } from 'react';
import { Star, TrendingUp, Gauge, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { usePaymentsCreatePremiumLeadCheckoutMutation } from '@/features/payments/paymentsApi';

interface PremiumLeadPaymentProps {
  open: boolean;
  onClose: () => void;
  masterId: string;
  masterName: string;
  onSuccess: (sessionId: string) => void;
}

export const PremiumLeadPayment: React.FC<PremiumLeadPaymentProps> = ({
  open,
  onClose,
  masterId,
  masterName,
  onSuccess,
}) => {
  const [amount, setAmount] = useState(75);
  const [createCheckout, { isLoading }] = usePaymentsCreatePremiumLeadCheckoutMutation();

  const platformFee = Math.round(amount * 0.25);
  const masterAmount = amount - platformFee;

  const handlePayment = async () => {
    try {
      const response = await createCheckout({ masterId, amount }).unwrap();
      if (response.url) {
        onSuccess(response.sessionId);
        window.location.href = response.url;
      }
    } catch (error) {
      console.error('Failed to create premium lead checkout:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="size-5 text-amber-500" />
            Приоритетный лид
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <Alert className="rounded-lg">
            <AlertDescription>Приоритетный лид получает максимальное внимание мастера!</AlertDescription>
          </Alert>

          <p className="text-sm text-muted-foreground">
            Мастер: <strong className="text-foreground">{masterName}</strong>
          </p>

          <div className="space-y-4">
            <p className="text-sm">
              Сумма: <strong>{amount} MDL</strong>
            </p>
            <Slider
              value={[amount]}
              onValueChange={([v]) => setAmount(v ?? 75)}
              min={50}
              max={100}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>50 MDL</span>
              <span>75 MDL</span>
              <span>100 MDL</span>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Мастер получит:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{masterAmount} MDL</span>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Комиссия платформы (25%):</span>
              <span>{platformFee} MDL</span>
            </div>
          </div>

          <h3 className="text-base font-semibold">Преимущества приоритетного лида:</h3>

          <div className="space-y-4">
            <div className="flex gap-3">
              <Gauge className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">Быстрый ответ</p>
                <p className="text-xs text-muted-foreground">
                  Мастер видит что лид оплачен и отвечает в первую очередь
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <TrendingUp className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold">Высокий приоритет</p>
                <p className="text-xs text-muted-foreground">
                  Ваш запрос показывается первым в списке лидов мастера
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Star className="mt-0.5 size-5 shrink-0 fill-amber-400 text-amber-500" />
              <div>
                <p className="text-sm font-semibold">Золотая метка</p>
                <p className="text-xs text-muted-foreground">
                  Ваш лид выделяется среди остальных запросов
                </p>
              </div>
            </div>
          </div>

          <Badge className="w-fit" variant="secondary">
            💎 Рекомендуем для срочных заказов
          </Badge>
        </div>

        <DialogFooter className="gap-2 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Отмена
          </Button>
          <Button
            onClick={handlePayment}
            disabled={isLoading}
            className="bg-gradient-to-r from-pink-500 to-orange-500 text-white shadow-md hover:from-pink-600 hover:to-orange-600"
          >
            {isLoading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              `Оплатить ${amount} MDL`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
