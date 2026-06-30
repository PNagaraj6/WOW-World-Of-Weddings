import { type LucideIcon } from 'lucide-react';

interface PlannerEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function PlannerEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: PlannerEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 px-6 py-16 text-center shadow-sm">
      <div className="rounded-full bg-white p-4 shadow-sm">
        <Icon size={28} className="text-rose-500" />
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-600">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
