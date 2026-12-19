import { useState } from 'react';
import { Download, Search, Eye, Flag, Send, X, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const TREND_DATA = [
  { week: 'W1', score: 66, attendance: 84 },
  { week: 'W2', score: 70, attendance: 86 },
  { week: 'W3', score: 74, attendance: 88 },
  { week: 'W4', score: 78, attendance: 90 },
];

const MODULE_BREAKDOWN = [
  { topic: 'Arrays', avgScore: 78, passRate: 84 },
  { topic: 'OOP', avgScore: 68, passRate: 72 },
  { topic: 'SQL', avgScore: 74, passRate: 80 },
  { topic: 'React', avgScore: 81, passRate: 86 },
];

export default function StudentPerformancePage({ students, selectedBatch }) {
  const [dateRange, setDateRange] = useState('This Month');
  const [tab, setTab] = useState('All Students');
  const [search, setSearch] = useState('');
  const [drawerStudent, setDrawerStudent] = useState(null);
  const [note, setNote] = useState('');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const baseList = selectedBatch === 'All' ? students : students.filter((s) => s.batch === selectedBatch);

  const getReadiness = (s) => {
    if (s.averageScore >= 75 && s.attendance >= 85) return { label: 'On Track', cls: 'bg-emerald-50 text-emerald-700' };
    if (s.averageScore >= 60) return { label: 'Borderline', cls: 'bg-amber-50 text-amber-700' };
    return { label: 'At Risk', cls: 'bg-rose-50 text-rose-700' };
  };

  const filtered = baseList.filter((s) => {
    if (tab === 'Top Performers' && s.averageScore < 75) return false;
    if (tab === 'Needs Attention' && s.averageScore >= 65) return false;
    if (tab === 'Placement Eligible' && (s.averageScore < 70 || s.attendance < 80)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.batch.toLowerCase().includes(q);
    }
    return true;
  });

  const avgScore = baseList.length ? Math.round(baseList.reduce((a, b) => a + b.averageScore, 0) / baseList.length) : 0;
  const avgAtt = baseList.length ? Math.round(baseList.reduce((a, b) => a + b.attendance, 0) / baseList.length) : 0;
  const atRiskCount = baseList.filter((s) => s.averageScore < 60).length;

  const exportCsv = () => {
    const csv = ['Name,Batch,Attendance,AvgScore,Progress', ...filtered.map((s) => `"${s.name}","${s.batch}",${s.attendance},${s.averageScore},${s.progress}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trainer_student_performance.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {['This Week', 'This Month', 'Current Module', 'All Time'].map((d) => (
            <button
              key={d}
              onClick={() => setDateRange(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                dateRange === d ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{avgScore}%</div><div className="text-xs text-slate-500">Avg. Batch Score</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{avgAtt}%</div><div className="text-xs text-slate-500">Avg. Attendance</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">76%</div><div className="text-xs text-slate-500">Module Completion Rate</div></div>
        <div className={`rounded-xl border p-4 shadow-xs ${atRiskCount > 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200'}`}>
          <div className="text-2xl font-bold text-rose-600 flex items-center gap-1.5">{atRiskCount} {atRiskCount > 0 && <AlertTriangle className="w-5 h-5" />}</div>
          <div className="text-xs text-rose-700 font-medium">Students At Risk</div>
        </div>
      </div>

      {/* Two-Column Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Score &amp; Attendance Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" />
                <YAxis domain={[50, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="score" name="Avg Score %" stroke="#10b981" strokeWidth={2.5} />
                <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="#4f46e5" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Module / Assessment Breakdown</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MODULE_BREAKDOWN}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="topic" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgScore" name="Avg Marks %" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="passRate" name="Pass Rate %" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Student Performance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['All Students', 'Top Performers', 'Needs Attention', 'Placement Eligible'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="relative w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Attendance</th><th className="px-4 py-3">Test Avg</th><th className="px-4 py-3">Task Progress</th><th className="px-4 py-3">Readiness</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const readiness = getReadiness(s);
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="font-semibold text-slate-900">{s.name}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-medium">{s.batch}</span></td>
                    <td className="px-4 py-3">{s.attendance}%</td>
                    <td className="px-4 py-3 font-semibold">{s.averageScore}%</td>
                    <td className="px-4 py-3">
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${s.progress}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${readiness.cls}`}>{readiness.label}</span></td>
                    <td className="px-4 py-3">
                      <button onClick={() => setDrawerStudent(s)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold">
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Student Performance Drawer */}
      {drawerStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900">{drawerStudent.name}</h3>
                <p className="text-xs text-slate-500">{drawerStudent.batch} • {drawerStudent.course}</p>
              </div>
              <button onClick={() => setDrawerStudent(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border"><div className="font-bold text-base">{drawerStudent.attendance}%</div>Attendance</div>
              <div className="p-3 rounded-xl bg-slate-50 border"><div className="font-bold text-base">{drawerStudent.averageScore}%</div>Test Avg</div>
              <div className="p-3 rounded-xl bg-slate-50 border"><div className="font-bold text-base">{drawerStudent.progress}%</div>Progress</div>
            </div>
            <div className="text-xs space-y-2">
              <div className="font-bold text-slate-900">Trainer Feedback</div>
              <div className="p-3 rounded-xl bg-slate-50 border text-slate-600">{drawerStudent.trainerFeedback}</div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Send Motivational / Warning Note</label>
              <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write note to student..." className="w-full px-3 py-2 text-sm border rounded-lg" />
              <div className="flex gap-2">
                <button onClick={() => { notify(`Sent note to ${drawerStudent.name}`); setNote(''); setDrawerStudent(null); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><Send className="w-3.5 h-3.5" /> Send Note</button>
                <button onClick={() => { notify(`Flagged ${drawerStudent.name} for 1-on-1 mentoring`); setDrawerStudent(null); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"><Flag className="w-3.5 h-3.5" /> Flag At-Risk</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
