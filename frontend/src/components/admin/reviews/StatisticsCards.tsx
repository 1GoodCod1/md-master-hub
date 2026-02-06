import { MessageSquare, Clock, Eye, EyeOff, Flag } from 'lucide-react';
import { AdminStatCard } from '@/components/admin/common/AdminStatCard';

interface StatisticsCardsProps {
  totalReviews: number;
  pendingReviews: number;
  visibleReviews: number;
  hiddenReviews: number;
  reportedReviews: number;
}

export default function StatisticsCards({
  totalReviews,
  pendingReviews,
  visibleReviews,
  hiddenReviews,
  reportedReviews,
}: StatisticsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <AdminStatCard staggerIndex={0} value={totalReviews}
        label="Total"
        icon={<MessageSquare className="size-6" />}
        iconBgClassName="bg-primary"
        cardClassName="border-primary/20 bg-primary/5" />
      <AdminStatCard staggerIndex={1} value={pendingReviews}
        label="Pending"
        icon={<Clock className="size-6" />}
        iconBgClassName="bg-amber-500"
        cardClassName="border-amber-500/20 bg-amber-500/10" />
      <AdminStatCard staggerIndex={2} value={visibleReviews}
        label="Visible"
        icon={<Eye className="size-6" />}
        iconBgClassName="bg-emerald-600"
        cardClassName="border-emerald-500/20 bg-emerald-500/10" />
      <AdminStatCard staggerIndex={3} value={hiddenReviews}
        label="Hidden"
        icon={<EyeOff className="size-6" />}
        iconBgClassName="bg-muted-foreground"
        cardClassName="border-border bg-muted/30" />
      <AdminStatCard staggerIndex={4} value={reportedReviews} label="Reported" icon={<Flag className="size-6" />} iconBgClassName="bg-destructive" cardClassName="border-destructive/20 bg-destructive/10" />
    </div>
  );
}
