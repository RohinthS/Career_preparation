import { Users, Layers, BookOpen, ClipboardCheck, AlertTriangle, Plus, CalendarClock } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function TrainerOverviewPage({ state, selectedBatch, onNavigate }) {
  const students = selectedBatch === 'All' ? state.students : state.students.filter((s) => s.batch === selectedBatch);
  const atRisk = students.filter((s) => s.averageScore < 55);

  const cards = [
    { label: 'Total Students', value: students.length, icon: Users, accent: 'bg-emerald-50 text-emerald-600' },
    { label: 'Assigned Batches', value: state.batches.length, icon: Layers, accent: 'bg-indigo-50 text-indigo-600' },
    { label: 'Active Courses', value: state.courses.length, icon: BookOpen, accent: 'bg-sky-50 text-sky-600' },
    { label: 'Pending Assessments', value: state.assessments.length, icon: ClipboardCheck, accent: 'bg-amber-50 text-amber-600' },
  ];

  const progressData = [
    { week: 'W1', score: 66 },
    { week: 'W2', score: 70 },
    { week: 'W3', score: 74 },
    { week: 'W4', score: 79 },
  ];

  const batchPerf = state.batches.map((b) => {
    const bs = state.students.filter((s) => s.batch === b);
    const avg = bs.length ? Math.round(bs.reduce((a, c) => a + c.averageScore, 0) / bs.length) : 0;
    return { batch: b, avgScore: avg };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <span className={`inline-flex p-2 rounded-lg mb-3 ${c.accent}`}><Icon className="w-4 h-4" /></span>
              <div className="text-2xl font-bold text-slate-900">{c.value}</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions & At-Risk Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-900">Quick Actions</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onNavigate('assessments')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><Plus className="w-3.5 h-3.5" /> Create Assessment</button>
            <button onClick={() => onNavigate('practice-activities')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"><Plus className="w-3.5 h-3.5" /> Add Practice</button>
            <button onClick={() => onNavigate('mock-schedule')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold"><CalendarClock className="w-3.5 h-3.5" /> Schedule Interview</button>
          </div>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <div className="text-xs text-rose-800">
            <span className="font-bold">{atRisk.length} At-Risk Student(s)</span> below 55% average.{' '}
            <button onClick={() => onNavigate('my-students')} className="underline font-semibold">Review now</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Student Progress Over Time</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Batch Performance Comparison</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batchPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="batch" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Bar dataKey="avgScore" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Today&apos;s Classes &amp; Upcoming Assessments</h3>
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 flex justify-between"><span className="font-semibold">PY-2026-A: OOP Patterns</span><span className="text-slate-500">10:00 AM</span></div>
            <div className="p-2.5 rounded-lg bg-slate-50 flex justify-between"><span className="font-semibold">FS-2026-A: React Hooks Lab</span><span className="text-slate-500">02:00 PM</span></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Pending Evaluations</h3>
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-lg bg-amber-50/60 flex justify-between"><span>Resume Reviews Pending</span><span className="font-bold text-amber-700">{state.resumes.filter((r) => r.status !== 'Approved').length}</span></div>
            <div className="p-2.5 rounded-lg bg-indigo-50/60 flex justify-between"><span>Interview Feedback Pending</span><span className="font-bold text-indigo-700">{state.interviews.filter((i) => i.status !== 'Completed').length}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
