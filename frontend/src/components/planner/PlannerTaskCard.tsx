import { useEffect, useState } from 'react';
import { CalendarRange, CheckCircle2, CircleDashed, Clock3, Sparkles, Tag } from 'lucide-react';
import PlannerSubtaskList from './PlannerSubtaskList';

interface PlannerTaskCardProps {
  id: string;
  title: string;
  category?: string;
  status: string;
  dueDate?: string;
  priority: number;
  description?: string;
  onStatusToggle?: (taskId: string, status: string) => void;
  onDelete?: (taskId: string) => void;
}

const categoryStyles: Record<string, string> = {
  Venue: 'bg-rose-100 text-rose-700',
  Photography: 'bg-violet-100 text-violet-700',
  Catering: 'bg-amber-100 text-amber-700',
  Shopping: 'bg-emerald-100 text-emerald-700',
  Documentation: 'bg-sky-100 text-sky-700',
  Other: 'bg-slate-100 text-slate-700',
};

const priorityStyles: Record<string, string> = {
  high: 'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-emerald-100 text-emerald-700',
};

function getPriorityLevel(priority: number) {
  if (priority <= 2) return { label: 'High', tone: 'high' as const };
  if (priority <= 4) return { label: 'Medium', tone: 'medium' as const };
  return { label: 'Low', tone: 'low' as const };
}

function getDueState(dueDate?: string) {
  if (!dueDate) return { label: 'No due date', tone: 'slate' as const, countdown: 'No deadline yet' };
  const now = new Date();
  const due = new Date(dueDate);
  const diff = Math.floor((due.getTime() - now.setHours(0, 0, 0, 0)) / 86400000);

  if (diff < 0) return { label: 'Overdue', tone: 'rose' as const, countdown: `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} late` };
  if (diff === 0) return { label: 'Due today', tone: 'amber' as const, countdown: 'Due today' };
  if (diff === 1) return { label: 'Due tomorrow', tone: 'amber' as const, countdown: '1 day left' };
  if (diff <= 7) return { label: 'Upcoming', tone: 'violet' as const, countdown: `${diff} days left` };
  return { label: 'Scheduled', tone: 'emerald' as const, countdown: `${diff} days left` };
}

export default function PlannerTaskCard({
  id,
  title,
  category,
  status,
  dueDate,
  priority,
  description,
  onStatusToggle,
  onDelete,
}: PlannerTaskCardProps) {
  const isCompleted = status === 'completed';
  const priorityLevel = getPriorityLevel(priority);
  const dueState = getDueState(dueDate);

  const buildSubtasks = () => [
    { id: `${id}-1`, title: `Review ${title.toLowerCase()}`, completed: isCompleted },
    { id: `${id}-2`, title: `Confirm ${title.toLowerCase()} details`, completed: isCompleted },
  ];

  const [subtasks, setSubtasks] = useState(buildSubtasks());

  useEffect(() => {
    setSubtasks(buildSubtasks());
  }, [id, title, status]);

  const handleSubtaskToggle = (subtaskId: string) => {
    const nextSubtasks = subtasks.map((subtask) =>
      subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask,
    );
    setSubtasks(nextSubtasks);
    const allCompleted = nextSubtasks.every((subtask) => subtask.completed);
    onStatusToggle?.(id, allCompleted ? 'completed' : 'pending');
  };

  return (
    <article className={`rounded-[24px] border p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${isCompleted ? 'border-emerald-100 bg-emerald-50/50' : 'border-slate-200 bg-white'}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onStatusToggle?.(id, isCompleted ? 'pending' : 'completed')}
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-emerald-500 hover:text-emerald-600"
            >
              {isCompleted ? <CheckCircle2 size={18} className="text-emerald-600" /> : <CircleDashed size={18} />}
            </button>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[priorityLevel.tone]}`}>
              {priorityLevel.label} priority
            </span>
            {category ? (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${categoryStyles[category] ?? categoryStyles.Other}`}>
                {category}
              </span>
            ) : null}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
              {isCompleted ? <Sparkles size={16} className="text-emerald-600" /> : null}
            </div>
            {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-slate-600">
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 ${dueState.tone === 'rose' ? 'bg-rose-50 text-rose-700' : dueState.tone === 'amber' ? 'bg-amber-50 text-amber-700' : dueState.tone === 'violet' ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-700'}`}>
              <CalendarRange size={14} />
              {dueState.label}
            </span>
            {dueDate ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                <Clock3 size={14} />
                {new Date(dueDate).toLocaleDateString()}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              <Tag size={14} />
              {dueState.countdown}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start">
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(id)}
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-400 hover:text-rose-600"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>

      <PlannerSubtaskList subtasks={subtasks} onToggle={handleSubtaskToggle} />
    </article>
  );
}
