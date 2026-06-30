interface TimelineStage {
  label: string;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
  }>;
}

interface PlannerTimelineProps {
  stages: TimelineStage[];
}

export default function PlannerTimeline({ stages }: PlannerTimelineProps) {
  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Planner timeline</p>
        <h3 className="mt-2 text-xl font-semibold text-slate-900">Stay aligned with every milestone</h3>
      </div>

      <div className="mt-6 grid gap-3">
        {stages.map((stage) => (
          <div key={stage.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-sm font-semibold text-slate-800">{stage.label}</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {stage.tasks.length > 0 ? (
                stage.tasks.slice(0, 3).map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 shadow-sm">
                    <span className="truncate">{task.title}</span>
                    <span className={`text-xs ${task.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {task.status === 'completed' ? 'Done' : 'Pending'}
                    </span>
                  </li>
                ))
              ) : (
                <li className="rounded-xl bg-white px-3 py-2 text-slate-500">No tasks yet</li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
