import { type LucideIcon } from 'lucide-react';

interface StatCardItem {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone: 'rose' | 'amber' | 'emerald' | 'violet' | 'slate';
}

interface PlannerStatsCardsProps {
  stats: StatCardItem[];
}

const toneClasses: Record<StatCardItem['tone'], string> = {
  rose: 'from-rose-500/10 to-rose-100 text-rose-700',
  amber: 'from-amber-400/15 to-amber-100 text-amber-700',
  emerald: 'from-emerald-500/10 to-emerald-100 text-emerald-700',
  violet: 'from-violet-500/10 to-violet-100 text-violet-700',
  slate: 'from-slate-500/10 to-slate-100 text-slate-700',
};

export default function PlannerStatsCards({ stats }: PlannerStatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`rounded-2xl border border-white/70 bg-gradient-to-br ${toneClasses[stat.tone]} p-4 shadow-sm transition-transform duration-200 hover:-translate-y-1`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{stat.label}</p>
              <div className="rounded-xl bg-white/70 p-2 shadow-sm">
                <Icon size={18} />
              </div>
            </div>
            <p className="mt-4 text-2xl font-semibold">{stat.value}</p>
            <p className="mt-1 text-sm opacity-80">{stat.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
