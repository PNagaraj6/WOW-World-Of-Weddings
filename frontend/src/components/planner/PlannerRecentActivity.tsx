import { Sparkles, CheckCircle2, PencilLine } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'added' | 'completed' | 'updated';
  title: string;
  time: string;
}

interface PlannerRecentActivityProps {
  activities: ActivityItem[];
}

const icons = {
  added: Sparkles,
  completed: CheckCircle2,
  updated: PencilLine,
};

const toneClasses = {
  added: 'bg-rose-50 text-rose-700',
  completed: 'bg-emerald-50 text-emerald-700',
  updated: 'bg-amber-50 text-amber-700',
};

export default function PlannerRecentActivity({ activities }: PlannerRecentActivityProps) {
  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Recent activity</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">Live momentum across your planner</h3>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {activities.map((activity) => {
          const Icon = icons[activity.type];
          return (
            <div key={activity.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
              <div className={`rounded-xl p-2 ${toneClasses[activity.type]}`}>
                <Icon size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{activity.title}</p>
                <p className="mt-1 text-sm text-slate-500">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
