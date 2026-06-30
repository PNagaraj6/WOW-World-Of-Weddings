import { CheckCircle2, Circle } from 'lucide-react';

interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

interface PlannerSubtaskListProps {
  subtasks: Subtask[];
  onToggle: (subtaskId: string) => void;
}

export default function PlannerSubtaskList({ subtasks, onToggle }: PlannerSubtaskListProps) {
  return (
    <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-center justify-between text-sm font-medium text-slate-700">
        <span>Checklist</span>
        <span>
          {subtasks.filter((item) => item.completed).length}/{subtasks.length}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {subtasks.map((subtask) => (
          <li key={subtask.id}>
            <button
              type="button"
              onClick={() => onToggle(subtask.id)}
              className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm text-slate-600 transition hover:bg-white"
            >
              {subtask.completed ? (
                <CheckCircle2 size={16} className="text-emerald-600" />
              ) : (
                <Circle size={16} className="text-slate-400" />
              )}
              <span className={subtask.completed ? 'text-slate-500 line-through' : ''}>{subtask.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
