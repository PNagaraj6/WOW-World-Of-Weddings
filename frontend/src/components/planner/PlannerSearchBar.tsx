import { Search } from 'lucide-react';

interface PlannerSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function PlannerSearchBar({ value, onChange, placeholder = 'Search tasks' }: PlannerSearchBarProps) {
  return (
    <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-rose-400 focus-within:ring-2 focus-within:ring-rose-100">
      <Search size={18} className="text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
        placeholder={placeholder}
      />
    </label>
  );
}
