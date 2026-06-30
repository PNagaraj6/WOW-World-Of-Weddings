import { CheckCircle2 } from 'lucide-react';

interface PlannerProgressCardProps {
  completed: number;
  total: number;
  percentage: number;
}

export default function PlannerProgressCard({ completed, total, percentage }: PlannerProgressCardProps) {
  const progressColor =
    percentage <= 30 ? 'from-rose-500 to-orange-400' : percentage <= 70 ? 'from-amber-400 to-orange-400' : 'from-emerald-500 to-lime-400';

  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Planning progress</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">Momentum is looking strong</h3>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
          <CheckCircle2 size={16} />
          {percentage}% complete
        </div>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${progressColor}`}
          style={{ width: `${Math.max(4, Math.min(100, percentage))}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <span>
          {completed}/{total} tasks completed
        </span>
        <span className="font-medium text-slate-900">{percentage}%</span>
      </div>
    </div>
  );
}
