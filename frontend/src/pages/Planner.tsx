import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Plus,
  Users,
  DollarSign,
  CheckSquare,
  Clock,
  Zap,
  Heart,
} from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import StatCard from '../components/planner/StatCard';
import Countdown from '../components/planner/Countdown';
import ProgressBar from '../components/planner/ProgressBar';
import TaskFilterBar from '../components/planner/TaskFilterBar';
import TaskCard from '../components/planner/TaskCard';
import EmptyState from '../components/planner/EmptyState';
import {
  SkeletonStatCard,
  SkeletonTaskList,
  SkeletonProgressBar,
} from '../components/planner/Skeletons';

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


export default function Planner() {
  const queryClient = useQueryClient();
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [newPlan, setNewPlan] = useState({
    partnerName: '',
    weddingDate: '',
    totalBudget: '',
  });

  // Task filtering state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'title'>('dueDate');

  const { data: plans = [], isLoading: isPlansLoading } = useQuery<WeddingPlan[]>({
    queryKey: ['planner-plans'],
    queryFn: async () => {
      const { data } = await api.get<WeddingPlan[]>('/planner/plans');
      return data;
    },
  });

  const activePlanId = selectedPlanId || plans[0]?.id || '';

  const { data: timeline, isLoading: isTimelineLoading } = useQuery<
    PlannerTimeline | null
  >({
    queryKey: ['planner-timeline', activePlanId],
    enabled: Boolean(activePlanId),
    queryFn: async () => {
      const { data } = await api.get<PlannerTimeline>(
        `/planner/timeline?planId=${activePlanId}`
      );
      return data;
    },
  });

  // Extract unique categories from tasks
  const categories = useMemo(() => {
    if (!timeline?.tasks) return [];
    const cats = new Set(timeline.tasks.map((t) => t.category).filter(Boolean));
    return Array.from(cats).sort();
  }, [timeline?.tasks]);

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    if (!timeline?.tasks) return [];

    let filtered = timeline.tasks;

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter((t) => t.category === categoryFilter);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((t) =>
        t.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          return a.priority - b.priority;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'dueDate':
        default:
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
    });

    return sorted;
  }, [timeline?.tasks, statusFilter, categoryFilter, searchTerm, sortBy]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!timeline) return null;

    const plan = timeline.plan;
    const tasks = timeline.tasks;

    const daysRemaining = Math.floor(
      (new Date(plan.weddingDate).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24)
    );

    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const pendingTasks = tasks.length - completedTasks;

    return {
      weddingDate: plan.weddingDate,
      daysRemaining,
      totalBudget: plan.totalBudget || 0,
      spentAmount: plan.spentAmount || 0,
      completedTasks,
      pendingTasks,
      totalTasks: tasks.length,
    };
  }, [timeline]);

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
      toast.success('Task deleted!');
    },
    onError: () => {
      toast.error('Failed to delete task');
    },
  });

  // Loading state for initial plans
  if (isPlansLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold text-gray-900">Wedding Planner</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
        <SkeletonProgressBar />
      </div>
    );
  }

  // Empty state - no plans
  if (plans.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-display font-bold text-gray-900">Wedding Planner</h1>
          <button onClick={() => setShowCreatePlan(true)} className="btn-primary">
            <Plus size={18} className="inline mr-2" /> Create Plan
          </button>
        </div>

        {!showCreatePlan ? (
          <EmptyState
            icon={Heart}
            title="Start Planning Your Wedding"
            description="Create your wedding plan to get an auto-generated timeline and tasks."
            actionLabel="Create Wedding Plan"
            onAction={() => setShowCreatePlan(true)}
          />
        ) : (
          <div className="card max-w-md mx-auto p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Wedding Plan</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Partner's Name
                </label>
                <input
                  type="text"
                  value={newPlan.partnerName}
                  onChange={(e) =>
                    setNewPlan({ ...newPlan, partnerName: e.target.value })
                  }
                  className="input-field w-full"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Wedding Date
                </label>
                <input
                  type="date"
                  value={newPlan.weddingDate}
                  onChange={(e) =>
                    setNewPlan({ ...newPlan, weddingDate: e.target.value })
                  }
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Budget (₹)
                </label>
                <input
                  type="number"
                  value={newPlan.totalBudget}
                  onChange={(e) =>
                    setNewPlan({ ...newPlan, totalBudget: e.target.value })
                  }
                  className="input-field w-full"
                  placeholder="e.g. 2000000"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => createPlan.mutate()}
                  className="btn-primary flex-1"
                  disabled={createPlan.isPending}
                >
                  {createPlan.isPending ? 'Creating...' : 'Create Plan'}
                </button>
                <button
                  onClick={() => setShowCreatePlan(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Loading state for timeline
  if (isTimelineLoading || !timeline || !stats) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold text-gray-900">Wedding Planner</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
        <SkeletonProgressBar />
        <SkeletonTaskList />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Wedding Planner
          </h1>
          <p className="text-gray-500 mt-1">Plan your perfect wedding</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowCreatePlan((prev) => !prev)} className="btn-secondary">
            <Plus size={18} className="inline mr-2" /> New Plan
          </button>
          <select
            value={activePlanId}
            onChange={(e) => setSelectedPlanId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-50 transition"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {new Date(plan.weddingDate).toLocaleDateString()} - {plan.partnerName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Create New Plan Form */}
      {showCreatePlan && (
        <div className="card p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Another Plan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              value={newPlan.partnerName}
              onChange={(e) =>
                setNewPlan({ ...newPlan, partnerName: e.target.value })
              }
              className="input-field"
              placeholder="Partner name"
            />
            <input
              type="date"
              value={newPlan.weddingDate}
              onChange={(e) =>
                setNewPlan({ ...newPlan, weddingDate: e.target.value })
              }
              className="input-field"
            />
            <input
              type="number"
              value={newPlan.totalBudget}
              onChange={(e) =>
                setNewPlan({ ...newPlan, totalBudget: e.target.value })
              }
              className="input-field"
              placeholder="Budget"
            />
            <div className="flex gap-3">
              <button
                onClick={() => createPlan.mutate()}
                className="btn-primary flex-1"
                disabled={createPlan.isPending}
              >
                {createPlan.isPending ? 'Creating...' : 'Create'}
              </button>
              <button
                onClick={() => setShowCreatePlan(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Countdown Component */}
      <Countdown weddingDate={stats.weddingDate} partnerName={timeline.plan.partnerName} />

      {/* Dashboard Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          icon={Calendar}
          label="Days Remaining"
          value={Math.max(0, stats.daysRemaining)}
          color="primary"
          subtext={
            stats.daysRemaining >= 0 ? 'Until your big day' : 'Wedding completed!'
          }
        />
        <StatCard
          icon={CheckSquare}
          label="Tasks Completed"
          value={stats.completedTasks}
          color="success"
          subtext={`of ${stats.totalTasks} total`}
        />
        <StatCard
          icon={Clock}
          label="Pending Tasks"
          value={stats.pendingTasks}
          color="warning"
          subtext="Action required"
        />
        <StatCard
          icon={DollarSign}
          label="Budget"
          value={`₹${(stats.totalBudget / 100000).toFixed(1)}L`}
          color="info"
          subtext={`Spent: ₹${(stats.spentAmount / 100000).toFixed(1)}L`}
        />
        <StatCard
          icon={Users}
          label="Progress"
          value={`${timeline.progress.percentage}%`}
          color="primary"
          subtext={`${timeline.progress.completed}/${timeline.progress.total}`}
        />
      </div>

      {/* Progress Section */}
      <div className="card p-6">
        <ProgressBar
          completed={timeline.progress.completed}
          total={timeline.progress.total}
        />
      </div>

      {/* Task Filter and Search */}
      <TaskFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        categoryFilter={categoryFilter}
        categories={categories}
        onCategoryFilterChange={setCategoryFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {/* Tasks Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4 pb-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Tasks</h2>
          <span className="text-sm text-gray-500">
            {filteredAndSortedTasks.length} task{filteredAndSortedTasks.length !== 1 ? 's' : ''}
          </span>
        </div>

        {filteredAndSortedTasks.length === 0 ? (
          <EmptyState
            icon={Zap}
            title="No tasks found"
            description={
              searchTerm || statusFilter !== 'all' || categoryFilter
                ? 'Try adjusting your filters or search term'
                : 'No tasks to display'
            }
          />
        ) : (
          <div className="space-y-2">
            {filteredAndSortedTasks.map((task) => (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                category={task.category}
                status={task.status}
                dueDate={task.dueDate}
                priority={task.priority}
                onStatusToggle={(taskId, newStatus) =>
                  updateTask.mutate({ taskId, status: newStatus })
                }
                onDelete={(taskId) => deleteTask.mutate(taskId)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
// ----------------------------------
// ----------------------------
// -------------------------
// example of a comment
// .............................
// ................................
// .........................
// .....