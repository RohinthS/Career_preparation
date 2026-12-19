import { Users, UserCheck, BookOpen, HelpCircle, ClipboardCheck, Award } from 'lucide-react';

export default function KpiCards({ kpis }) {
  const cards = [
    {
      label: 'Total Students',
      value: kpis?.totalStudents ?? 500,
      sub: `+${kpis?.studentsThisMonth ?? 12} this month`,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Trainers',
      value: kpis?.totalTrainers ?? 25,
      icon: UserCheck,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Courses',
      value: kpis?.courses ?? 18,
      icon: BookOpen,
      accent: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Questions',
      value: (kpis?.questions ?? 2450).toLocaleString(),
      icon: HelpCircle,
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Assessments',
      value: kpis?.assessments ?? 42,
      icon: ClipboardCheck,
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Placed Students',
      value: kpis?.placedStudents ?? 86,
      icon: Award,
      accent: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`p-2 rounded-lg ${card.accent}`}>
                <Icon className="w-4 h-4" />
              </span>
              {card.sub && (
                <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {card.sub}
                </span>
              )}
            </div>
            <div className="text-2xl font-bold text-slate-900">{card.value}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">{card.label}</div>
          </div>
        );
      })}
    </div>
  );
}
