import { CalendarDays, Sparkles, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface PlannerDashboardProps {
  partnerName: string;
  weddingDate: string;
  daysRemaining: number;
  isComplete: boolean;
  children?: ReactNode;
}

export default function PlannerDashboard({
  partnerName,
  weddingDate,
  daysRemaining,
  isComplete,
  children,
}: PlannerDashboardProps) {
  const formattedDate = new Date(weddingDate).toLocaleDateString('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-rose-100 bg-gradient-to-br from-rose-50 via-white to-amber-50 p-6 shadow-[0_20px_70px_-24px_rgba(190,24,93,0.35)] sm:p-8">
      <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.18),_transparent_65%)] lg:block" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1 text-sm font-medium text-rose-700 shadow-sm">
            <Sparkles size={16} />
            Wedding planning studio
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-semibold text-slate-900 sm:text-3xl">
              Your wedding plan, beautifully organized for {partnerName || 'your celebration'}.
            </h2>
            <p className="text-sm text-slate-600 sm:text-base">
              Keep every decision, task, and milestone in one calm, polished workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="rounded-full bg-white/80 px-3 py-1 shadow-sm">
              {isComplete ? 'Everything is ready' : `${daysRemaining > 0 ? `${daysRemaining} days to go` : 'The big day is here!'}`}
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 shadow-sm">
              {formattedDate}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/80 bg-white/80 p-4 shadow-sm backdrop-blur">
          <div className="flex items-center gap-2 text-rose-600">
            <CalendarDays size={18} />
            <span className="text-sm font-semibold">Wedding date</span>
          </div>
          <p className="mt-2 text-xl font-semibold text-slate-900">{formattedDate}</p>
          <p className="mt-1 text-sm text-slate-600">
            {isComplete ? 'All tasks are complete.' : 'A steady countdown keeps everything on track.'}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}
