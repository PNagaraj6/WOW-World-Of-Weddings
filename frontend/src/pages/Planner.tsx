import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Heart,
  Plus,
  Sparkles,
  Users,
  Zap,
  ListChecks,
} from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import {
  PlannerDashboard,
  PlannerStatsCards,
  PlannerProgressCard,
  PlannerSearchBar,
  PlannerFilters,
  PlannerTaskCard,
  PlannerTimeline,
  PlannerRecentActivity,
  PlannerEmptyState,
  PlannerCelebration,
} from '../components/planner';

interface WeddingPlan {
  id: string;
  partnerName: string;
  weddingDate: string;
  totalBudget?: number;
  spentAmount?: number;
  venue?: string;
  isCompleted?: boolean;
}

interface WeddingTask {
  id: string;
  title: string;
  status: string;
  category?: string;
  dueDate?: string;
  priority: number;
  description?: string;
  assignedTo?: string;
}

interface PlannerTimeline {
  plan: WeddingPlan;
  tasks: WeddingTask[];
  events: unknown[];
  progress: {
    total: number;
    completed: number;
    percentage: number;
  };
}

type StatusFilter = 'all' | 'pending' | 'completed';
type SortBy = 'dueDate' | 'priority' | 'recentlyAdded';

function getActivityItems(tasks: WeddingTask[]) {
  const completed = tasks.filter((task) => task.status === 'completed');
  const pending = tasks.filter((task) => task.status !== 'completed');

  return [
    ...tasks.slice(0, 2).map((task, index) => ({
      id: `added-${task.id}`,
      type: 'added' as const,
      title: `Task added: ${task.title}`,
      time: index === 0 ? 'Just now' : 'Earlier today',
    })),
    ...completed.slice(0, 2).map((task) => ({
      id: `completed-${task.id}`,
      type: 'completed' as const,
      title: `Task completed: ${task.title}`,
      time: 'Completed recently',
    })),
    ...pending.slice(0, 2).map((task, index) => ({
      id: `updated-${task.id}`,
      type: 'updated' as const,
      title: `Task updated: ${task.title}`,
      time: index === 0 ? 'Needs attention' : 'Priority adjusted',
    })),
  ].slice(0, 6);
}

function bucketTask(task: WeddingTask, index: number, weddingDate: string) {
  const dueDateValue = task.dueDate ? new Date(task.dueDate).getTime() : null;
  const weddingDateValue = new Date(weddingDate).getTime();

  if (dueDateValue && weddingDateValue) {
    const daysUntilWedding = Math.round((dueDateValue - weddingDateValue) / 86400000);
    if (daysUntilWedding <= -7) return 'Wedding Day';
    if (daysUntilWedding <= 7) return '1 Week Before';
    if (daysUntilWedding <= 30) return '1 Month Before';
    if (daysUntilWedding <= 90) return '3 Months Before';
    if (daysUntilWedding <= 180) return '6 Months Before';
    return '12 Months Before';
  }

  const fallbackBuckets = [
    '12 Months Before',
    '6 Months Before',
    '3 Months Before',
    '1 Month Before',
    '1 Week Before',
    'Wedding Day',
  ];

  return fallbackBuckets[index % fallbackBuckets.length];
}

export default function Planner() {
  const queryClient = useQueryClient();
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [newPlan, setNewPlan] = useState({
    partnerName: '',
    weddingDate: '',
    totalBudget: '',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('dueDate');

  const { data: plans = [], isLoading: isPlansLoading } = useQuery<WeddingPlan[]>({
    queryKey: ['planner-plans'],
    queryFn: async () => {
      const { data } = await api.get<WeddingPlan[]>('/planner/plans');
      return data;
    },
  });

  const activePlanId = selectedPlanId || plans[0]?.id || '';

  const { data: timeline, isLoading: isTimelineLoading } = useQuery<PlannerTimeline | null>({
    queryKey: ['planner-timeline', activePlanId],
    enabled: Boolean(activePlanId),
    queryFn: async () => {
      const { data } = await api.get<PlannerTimeline>(`/planner/timeline?planId=${activePlanId}`);
      return data;
    },
  });

  const categories = useMemo(() => {
    if (!timeline?.tasks) return [];
    const cats = new Set(timeline.tasks.map((task) => task.category).filter(Boolean));
    return Array.from(cats).sort();
  }, [timeline?.tasks]);

  const filteredAndSortedTasks = useMemo(() => {
    if (!timeline?.tasks) return [];

    let filtered = timeline.tasks;

    if (statusFilter !== 'all') {
      filtered = filtered.filter((task) => task.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter((task) =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          return a.priority - b.priority;
        case 'recentlyAdded':
          return (b.id?.localeCompare(a.id) ?? 0);
        case 'dueDate':
        default:
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
    });

    return sorted;
  }, [timeline?.tasks, statusFilter, searchTerm, sortBy]);

  const stats = useMemo(() => {
    if (!timeline) return null;

    const plan = timeline.plan;
    const tasks = timeline.tasks;
    const completedTasks = tasks.filter((task) => task.status === 'completed').length;
    const pendingTasks = tasks.length - completedTasks;
    const daysRemaining = Math.floor(
      (new Date(plan.weddingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
    );

    return {
      weddingDate: plan.weddingDate,
      daysRemaining,
      totalBudget: plan.totalBudget || 0,
      spentAmount: plan.spentAmount || 0,
      completedTasks,
      pendingTasks,
      totalTasks: tasks.length,
      completionPercentage: timeline.progress.percentage,
    };
  }, [timeline]);

  const timelineStages = useMemo(() => {
    if (!timeline?.tasks || !stats?.weddingDate) return [];

    const stages = [
      { label: '12 Months Before', tasks: [] as WeddingTask[] },
      { label: '6 Months Before', tasks: [] as WeddingTask[] },
      { label: '3 Months Before', tasks: [] as WeddingTask[] },
      { label: '1 Month Before', tasks: [] as WeddingTask[] },
      { label: '1 Week Before', tasks: [] as WeddingTask[] },
      { label: 'Wedding Day', tasks: [] as WeddingTask[] },
    ];

    timeline.tasks.forEach((task, index) => {
      const stageLabel = bucketTask(task, index, stats.weddingDate);
      const stage = stages.find((item) => item.label === stageLabel);
      if (stage) {
        stage.tasks.push(task);
      }
    });

    return stages;
  }, [timeline?.tasks, stats?.weddingDate]);

  const activities = useMemo(() => getActivityItems(timeline?.tasks ?? []), [timeline?.tasks]);
  const isComplete = Boolean(stats && stats.totalTasks > 0 && stats.completedTasks === stats.totalTasks);

  const createPlan = useMutation({
    mutationFn: async () => {
      if (!newPlan.partnerName.trim() || !newPlan.weddingDate) {
        throw new Error('Partner name and wedding date are required');
      }

      const { data } = await api.post('/planner/plan', {
        partnerName: newPlan.partnerName.trim(),
        weddingDate: newPlan.weddingDate,
        totalBudget: Number(newPlan.totalBudget) || undefined,
      });
      return data;
    },
    onSuccess: (createdPlan: WeddingPlan) => {
      toast.success('Wedding plan created!');
      setSelectedPlanId(createdPlan.id);
      queryClient.invalidateQueries({ queryKey: ['planner-plans'] });
      queryClient.invalidateQueries({ queryKey: ['planner-timeline'] });
      setShowCreatePlan(false);
      setNewPlan({ partnerName: '', weddingDate: '', totalBudget: '' });
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Failed to create plan';
      toast.error(message);
    },
  });

  const updateTask = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: string }) => {
      await api.put(`/planner/tasks/${taskId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planner-timeline', activePlanId] });
      toast.success('Task updated!');
    },
    onError: () => {
      toast.error('Failed to update task');
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (taskId: string) => {
      await api.delete(`/planner/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planner-timeline', activePlanId] });
      toast.success('Task removed!');
    },
    onError: () => {
      toast.error('Failed to remove task');
    },
  });

  if (isPlansLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-3">
          <div className="h-8 w-56 rounded-full bg-slate-200" />
          <div className="h-4 w-72 rounded-full bg-slate-100" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-[24px] bg-slate-100" />
          ))}
        </div>
        <div className="h-40 animate-pulse rounded-[24px] bg-slate-100" />
        <div className="h-24 animate-pulse rounded-[24px] bg-slate-100" />
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900">Wedding Planner</h1>
            <p className="mt-1 text-sm text-slate-500">Create a plan to turn your ideas into a calm, guided checklist.</p>
          </div>
          <button onClick={() => setShowCreatePlan(true)} className="btn-primary inline-flex items-center justify-center">
            <Plus size={18} className="mr-2" /> Create Plan
          </button>
        </div>

        {!showCreatePlan ? (
          <PlannerEmptyState
            icon={Heart}
            title="Start planning your wedding"
            description="Create your first plan to unlock a polished timeline, task tracking, and progress insights."
            actionLabel="Create Wedding Plan"
            onAction={() => setShowCreatePlan(true)}
          />
        ) : (
          <div className="mx-auto w-full max-w-xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Create your wedding plan</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Partner&apos;s Name</label>
                <input
                  type="text"
                  value={newPlan.partnerName}
                  onChange={(event) => setNewPlan({ ...newPlan, partnerName: event.target.value })}
                  className="input-field"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Wedding Date</label>
                <input
                  type="date"
                  value={newPlan.weddingDate}
                  onChange={(event) => setNewPlan({ ...newPlan, weddingDate: event.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Budget (₹)</label>
                <input
                  type="number"
                  value={newPlan.totalBudget}
                  onChange={(event) => setNewPlan({ ...newPlan, totalBudget: event.target.value })}
                  className="input-field"
                  placeholder="e.g. 2000000"
                />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button onClick={() => createPlan.mutate()} className="btn-primary flex-1" disabled={createPlan.isPending}>
                  {createPlan.isPending ? 'Creating...' : 'Create Plan'}
                </button>
                <button onClick={() => setShowCreatePlan(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (isTimelineLoading || !timeline || !stats) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-3">
          <div className="h-8 w-56 rounded-full bg-slate-200" />
          <div className="h-4 w-72 rounded-full bg-slate-100" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-[24px] bg-slate-100" />
          ))}
        </div>
        <div className="h-40 animate-pulse rounded-[24px] bg-slate-100" />
        <div className="h-48 animate-pulse rounded-[24px] bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Wedding Planner</h1>
          <p className="mt-1 text-sm text-slate-500">A refined workspace for every wedding decision and milestone.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button onClick={() => setShowCreatePlan((previous) => !previous)} className="btn-secondary inline-flex items-center justify-center">
            <Plus size={18} className="mr-2" /> New Plan
          </button>
          <select
            value={activePlanId}
            onChange={(event) => setSelectedPlanId(event.target.value)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {new Date(plan.weddingDate).toLocaleDateString()} · {plan.partnerName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showCreatePlan && (
        <div className="rounded-[28px] border border-rose-100 bg-gradient-to-r from-rose-50 via-white to-amber-50 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Create another plan</h2>
          <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_1fr_0.8fr_auto]">
            <input
              type="text"
              value={newPlan.partnerName}
              onChange={(event) => setNewPlan({ ...newPlan, partnerName: event.target.value })}
              className="input-field"
              placeholder="Partner name"
            />
            <input
              type="date"
              value={newPlan.weddingDate}
              onChange={(event) => setNewPlan({ ...newPlan, weddingDate: event.target.value })}
              className="input-field"
            />
            <input
              type="number"
              value={newPlan.totalBudget}
              onChange={(event) => setNewPlan({ ...newPlan, totalBudget: event.target.value })}
              className="input-field"
              placeholder="Budget"
            />
            <div className="flex gap-3">
              <button onClick={() => createPlan.mutate()} className="btn-primary" disabled={createPlan.isPending}>
                {createPlan.isPending ? 'Creating...' : 'Create'}
              </button>
              <button onClick={() => setShowCreatePlan(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <PlannerDashboard
        partnerName={timeline.plan.partnerName}
        weddingDate={stats.weddingDate}
        daysRemaining={stats.daysRemaining}
        isComplete={isComplete}
      />

      <PlannerStatsCards
        stats={[
          {
            label: 'Wedding date',
            value: new Date(stats.weddingDate).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }),
            detail: 'Your big-day milestone',
            icon: CalendarDays,
            tone: 'rose',
          },
          {
            label: 'Days remaining',
            value: Math.max(0, stats.daysRemaining),
            detail: stats.daysRemaining >= 0 ? 'Until your celebration' : 'The day has arrived',
            icon: Clock3,
            tone: 'amber',
          },
          {
            label: 'Completed tasks',
            value: stats.completedTasks,
            detail: `of ${stats.totalTasks} planned`,
            icon: CheckCircle2,
            tone: 'emerald',
          },
          {
            label: 'Pending tasks',
            value: stats.pendingTasks,
            detail: 'Still to finalize',
            icon: ListChecks,
            tone: 'violet',
          },
          {
            label: 'Budget',
            value: `₹${(stats.totalBudget / 100000).toFixed(1)}L`,
            detail: `Spent: ₹${(stats.spentAmount / 100000).toFixed(1)}L`,
            icon: DollarSign,
            tone: 'slate',
          },
        ]}
      />

      <PlannerProgressCard completed={stats.completedTasks} total={stats.totalTasks} percentage={stats.completionPercentage} />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <PlannerSearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search tasks by title" />
            <PlannerFilters
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          </div>

          {isComplete ? <PlannerCelebration /> : null}

          <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Task list</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900">Your wedding checklist</h2>
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                {filteredAndSortedTasks.length} task{filteredAndSortedTasks.length === 1 ? '' : 's'}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {filteredAndSortedTasks.length === 0 ? (
                <PlannerEmptyState
                  icon={Zap}
                  title="No tasks match your search"
                  description={searchTerm || statusFilter !== 'all' ? 'Adjust your search or filters to reveal more items.' : 'Add your first task and let this planner guide the next step.'}
                />
              ) : (
                filteredAndSortedTasks.map((task) => (
                  <PlannerTaskCard
                    key={task.id}
                    id={task.id}
                    title={task.title}
                    category={task.category}
                    status={task.status}
                    dueDate={task.dueDate}
                    priority={task.priority}
                    description={task.description}
                    onStatusToggle={(taskId, newStatus) => updateTask.mutate({ taskId, status: newStatus })}
                    onDelete={(taskId) => deleteTask.mutate(taskId)}
                  />
                ))
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <PlannerTimeline stages={timelineStages} />
          <PlannerRecentActivity activities={activities} />
        </div>
      </div>
    </div>
  );
}
