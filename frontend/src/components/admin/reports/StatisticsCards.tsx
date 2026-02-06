import { AlertTriangle, Clock, Eye, CheckCircle, XCircle } from 'lucide-react';
import { AdminStatCard } from '@/components/admin/common/AdminStatCard';

interface StatisticsCardsProps {
  totalReports: number;
  pendingReports: number;
  reviewedReports: number;
  resolvedReports: number;
  rejectedReports: number;
}

export default function StatisticsCards({
  totalReports,
  pendingReports,
  reviewedReports,
  resolvedReports,
  rejectedReports,
}: StatisticsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <AdminStatCard staggerIndex={0} value={totalReports} label="Total" icon={<AlertTriangle className="size-6" />} iconBgClassName="bg-destructive" cardClassName="border-destructive/20 bg-destructive/10" />
      <AdminStatCard staggerIndex={1} value={pendingReports}
        label="Pending"
        icon={<Clock className="size-6" />}
        iconBgClassName="bg-amber-500"
        cardClassName="border-amber-500/20 bg-amber-500/10" />
      <AdminStatCard staggerIndex={2} value={reviewedReports}
        label="Reviewed"
        icon={<Eye className="size-6" />}
        iconBgClassName="bg-primary"
        cardClassName="border-primary/20 bg-primary/5" />
      <AdminStatCard staggerIndex={3} value={resolvedReports}
        label="Resolved"
        icon={<CheckCircle className="size-6" />}
        iconBgClassName="bg-emerald-600"
        cardClassName="border-emerald-500/20 bg-emerald-500/10" />
      <AdminStatCard staggerIndex={4} value={rejectedReports}
        label="Rejected"
        icon={<XCircle className="size-6" />}
        iconBgClassName="bg-muted-foreground"
        cardClassName="border-border bg-muted/30" />
    </div>
  );
}
