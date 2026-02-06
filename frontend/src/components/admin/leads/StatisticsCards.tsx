import { Target, Sparkles, Hourglass, CheckCircle, Star } from 'lucide-react';
import { AdminStatCard } from '@/components/admin/common/AdminStatCard';

interface StatisticsCardsProps {
  totalLeads: number;
  newLeads: number;
  inProgressLeads: number;
  closedLeads: number;
  premiumLeads: number;
}

export default function StatisticsCards({
  totalLeads,
  newLeads,
  inProgressLeads,
  closedLeads,
  premiumLeads,
}: StatisticsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <AdminStatCard staggerIndex={0} value={totalLeads}
        label="Total"
        icon={<Target className="size-6" />}
        iconBgClassName="bg-primary"
        cardClassName="border-primary/20 bg-primary/5"
      />
      <AdminStatCard staggerIndex={1} value={newLeads}
        label="New"
        icon={<Sparkles className="size-6" />}
        iconBgClassName="bg-emerald-600"
        cardClassName="border-emerald-500/20 bg-emerald-500/10"
      />
      <AdminStatCard staggerIndex={2} value={inProgressLeads}
        label="In progress"
        icon={<Hourglass className="size-6" />}
        iconBgClassName="bg-amber-500"
        cardClassName="border-amber-500/20 bg-amber-500/10"
      />
      <AdminStatCard staggerIndex={3} value={closedLeads}
        label="Closed"
        icon={<CheckCircle className="size-6" />}
        iconBgClassName="bg-muted-foreground"
        cardClassName="border-border bg-muted/30"
      />
      <AdminStatCard staggerIndex={4} value={premiumLeads}
        label="Premium"
        icon={<Star className="size-6" />}
        iconBgClassName="bg-primary"
        cardClassName="border-primary/20 bg-primary/5"
      />
    </div>
  );
}
