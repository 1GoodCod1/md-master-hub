import { CreditCard, CheckCircle, Clock, XCircle, DollarSign } from 'lucide-react';
import { AdminStatCard } from '@/components/admin/common/AdminStatCard';

interface StatisticsCardsProps {
  totalPayments: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  totalRevenue: number;
}

export default function StatisticsCards({
  totalPayments,
  paidPayments,
  pendingPayments,
  failedPayments,
  totalRevenue,
}: StatisticsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <AdminStatCard staggerIndex={0} value={totalPayments}
        label="Total"
        icon={<CreditCard className="size-6" />}
        iconBgClassName="bg-primary"
        cardClassName="border-primary/20 bg-primary/5"
      />
      <AdminStatCard staggerIndex={1} value={paidPayments}
        label="Paid"
        icon={<CheckCircle className="size-6" />}
        iconBgClassName="bg-emerald-600"
        cardClassName="border-emerald-500/20 bg-emerald-500/10"
      />
      <AdminStatCard staggerIndex={2} value={pendingPayments}
        label="Pending"
        icon={<Clock className="size-6" />}
        iconBgClassName="bg-amber-500"
        cardClassName="border-amber-500/20 bg-amber-500/10"
      />
      <AdminStatCard staggerIndex={3} value={failedPayments}
        label="Failed"
        icon={<XCircle className="size-6" />}
        iconBgClassName="bg-destructive"
        cardClassName="border-destructive/20 bg-destructive/10"
      />
      <AdminStatCard staggerIndex={4} value={totalRevenue}
        label="Revenue"
        icon={<DollarSign className="size-6" />}
        iconBgClassName="bg-primary"
        cardClassName="border-primary/20 bg-primary/5"
      />
    </div>
  );
}
