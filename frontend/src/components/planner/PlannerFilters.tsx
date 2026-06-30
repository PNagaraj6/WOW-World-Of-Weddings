interface PlannerFiltersProps {
  statusFilter: 'all' | 'pending' | 'completed';
  onStatusFilterChange: (value: 'all' | 'pending' | 'completed') => void;
  sortBy: 'dueDate' | 'priority' | 'recentlyAdded';
  onSortChange: (value: 'dueDate' | 'priority' | 'recentlyAdded') => void;
}

const statusOptions: Array<{ label: string; value: PlannerFiltersProps['statusFilter'] }> = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
];

const sortOptions: Array<{ label: string; value: PlannerFiltersProps['sortBy'] }> = [
  { label: 'Due date', value: 'dueDate' },
  { label: 'Priority', value: 'priority' },
  { label: 'Recently added', value: 'recentlyAdded' },
];

export default function PlannerFilters({
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortChange,
}: PlannerFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap gap-2">
        {statusOptions.map((option) => {
          const isActive = statusFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onStatusFilterChange(option.value)}
              className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-slate-600">Sort by</label>
        <select
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value as PlannerFiltersProps['sortBy'])}
          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
