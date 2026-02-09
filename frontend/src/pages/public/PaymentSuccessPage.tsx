import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function PaymentSuccessPage() {
  const { t } = useTranslation();

  return (
    <div className="container max-w-md mx-auto py-12 px-4">
      <Card className="border-2 border-[#f5f4eb] dark:border-white/[0.08] text-center overflow-hidden">
        <CardContent className="p-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 mb-6">
            <CheckCircle className="h-10 w-10" />
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">
            {t('paymentOptions.successTitle')}
          </h1>
          <p className="text-muted-foreground mb-6">
            {t('paymentOptions.successMessage')}
          </p>
          <Button asChild>
            <RouterLink to="/plans">{t('paymentOptions.backToPlans')}</RouterLink>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
