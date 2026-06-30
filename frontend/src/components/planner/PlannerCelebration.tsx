import { Sparkles, PartyPopper } from 'lucide-react';

export default function PlannerCelebration() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-8 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
        <PartyPopper className="text-emerald-600" size={28} />
      </div>
      <h3 className="mt-4 text-2xl font-semibold text-slate-900">Congratulations! Wedding planning is complete.</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
        Every milestone has been checked off, and your celebration is ready to unfold beautifully.
      </p>
      <div className="mt-4 flex justify-center gap-2 text-amber-500">
        <Sparkles size={18} />
        <Sparkles size={18} />
        <Sparkles size={18} />
      </div>
    </div>
  );
}
