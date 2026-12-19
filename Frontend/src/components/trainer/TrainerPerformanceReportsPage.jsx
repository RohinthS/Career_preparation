import { useState } from 'react';
import { Download, Plus, Search, Eye, Edit2, Send, X } from 'lucide-react';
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
  { week: 'W1', attendance: 84, practice: 68, assessment: 70 },
  { week: 'W2', attendance: 86, practice: 72, assessment: 74 },
  { week: 'W3', attendance: 89, practice: 77, assessment: 78 },
  { week: 'W4', attendance: 91, practice: 82, assessment: 81 },
];

const SKILL_MOCK_DATA = [
  { area: 'Aptitude', score: 78 },
  { area: 'Python / DSA', score: 83 },
  { area: 'System Design', score: 71 },
  { area: 'Mock Interview', score: 80 },
];

const INITIAL_REPORTS = [
  { id: 'RPT-1', title: 'Aarav Sharma — Readiness Report', type: 'Student Reports', batch: 'PY-2026-A', period: 'Dec 2026', attendance: 94, testAvg: 85, mockScore: 88, credits: 90, readiness: 'Placement Ready', visibility: 'Published to Student', remarks: 'Ready for Tier-1 drives.' },
  { id: 'RPT-2', title: 'PY-2026-A — Monthly Batch Summary', type: 'Batch Summaries', batch: 'PY-2026-A', period: 'Dec 2026', attendance: 90, testAvg: 81, mockScore: 82, credits: 84, readiness: 'Placement Ready', visibility: 'Submitted to Admin', remarks: 'Strong cohort completion.' },
  { id: 'RPT-3', title: 'Priya Nair — Mid-Module Progress', type: 'Student Reports', batch: 'PY-2026-B', period: 'Dec 2026', attendance: 86, testAvg: 62, mockScore: 65, credits: 68, readiness: 'Needs Improvement', visibility: 'Draft', remarks: 'Needs extra OOP practice.' },
  { id: 'RPT-4', title: 'Rohan Verma — At-Risk Alert Report', type: 'At-Risk Alerts', batch: 'FS-2026-A', period: 'Dec 2026', attendance: 71, testAvg: 45, mockScore: 50, credits: 48, readiness: 'At Risk', visibility: 'Submitted to Admin', remarks: 'Scheduled 1-on-1 remedial.' },
];

export default function TrainerPerformanceReportsPage({ selectedBatch }) {
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [dateRange, setDateRange] = useState('This Month');
  const [tab, setTab] = useState('All Reports');
  const [search, setSearch] = useState('');
  const [previewReport, setPreviewReport] = useState(null);
  const [remarkText, setRemarkText] = useState('');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const filtered = reports.filter((r) => {
    if (selectedBatch !== 'All' && r.batch !== selectedBatch) return false;
    if (tab === 'Shared with Admin' && r.visibility !== 'Submitted to Admin') return false;
    if (!['All Reports', 'Shared with Admin'].includes(tab) && r.type !== tab) return false;
    if (search.trim()) return r.title.toLowerCase().includes(search.toLowerCase()) || r.batch.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  const exportCsv = () => {
    const csv = ['Title,Batch,Period,Attendance,TestAvg,MockScore,Readiness,Visibility', ...filtered.map((r) => `"${r.title}","${r.batch}","${r.period}",${r.attendance},${r.testAvg},${r.mockScore},"${r.readiness}","${r.visibility}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trainer_performance_reports.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {['This Week', 'This Month', 'Current Module', 'Custom'].map((d) => (
            <button key={d} onClick={() => setDateRange(d)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${dateRange === d ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {d}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setReports((p) => [
                { id: `RPT-${Date.now().toString().slice(-3)}`, title: `Batch Summary (${dateRange})`, type: 'Batch Summaries', batch: selectedBatch === 'All' ? 'PY-2026-A' : selectedBatch, period: 'Dec 2026', attendance: 89, testAvg: 79, mockScore: 81, credits: 82, readiness: 'Placement Ready', visibility: 'Draft', remarks: 'Auto-generated summary.' },
                ...p,
              ]);
              notify('Generated new performance report');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Generate Report
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"><Download className="w-3.5 h-3.5" /> PDF</button>
          <button onClick={exportCsv} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"><Download className="w-3.5 h-3.5" /> CSV</button>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">81%</div><div className="text-xs text-slate-500">Avg. Batch Readiness</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">84%</div><div className="text-xs text-slate-500">Assessment Pass Rate</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-sky-600">78%</div><div className="text-xs text-slate-500">Practice Completion</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{reports.filter((r) => r.visibility !== 'Draft').length} / {reports.filter((r) => r.visibility === 'Draft').length}</div><div className="text-xs text-slate-500">Shared / Pending</div></div>
      </div>

      {/* Two-Column Visual Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Batch Progress Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" />
                <YAxis domain={[50, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="#10b981" strokeWidth={2.5} />
                <Line type="monotone" dataKey="practice" name="Practice %" stroke="#0ea5e9" strokeWidth={2.5} />
                <Line type="monotone" dataKey="assessment" name="Assessment %" stroke="#4f46e5" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Skill &amp; Mock Interview Breakdown</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SKILL_MOCK_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="area" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Bar dataKey="score" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['All Reports', 'Student Reports', 'Batch Summaries', 'Shared with Admin', 'At-Risk Alerts'].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
            ))}
          </div>
          <div className="relative w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports..." className="w-full pl-9 pr-3 py-1.5 text-sm border rounded-lg" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Report / Student</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Metrics Snapshot</th><th className="px-4 py-3">Readiness</th><th className="px-4 py-3">Visibility</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3"><div className="font-semibold text-slate-900">{r.title}</div><div className="text-xs text-slate-400">{r.period}</div></td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-medium">{r.batch}</span></td>
                  <td className="px-4 py-3 text-xs text-slate-600">Att: {r.attendance}% • Test: {r.testAvg}% • Mock: {r.mockScore}%</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.readiness === 'Placement Ready' ? 'bg-emerald-50 text-emerald-700' : r.readiness === 'Needs Improvement' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`}>{r.readiness}</span></td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{r.visibility}</td>
                  <td className="px-4 py-3 flex items-center gap-1">
                    <button onClick={() => { setPreviewReport(r); setRemarkText(r.remarks); }} title="Preview / Edit Remarks" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { setPreviewReport(r); setRemarkText(r.remarks); }} title="Add Remarks" className="p-1.5 rounded hover:bg-slate-100 text-indigo-600"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { setReports((p) => p.map((x) => (x.id === r.id ? { ...x, visibility: 'Submitted to Admin' } : x))); notify(`Shared "${r.title}" with Admin & Student`); }} title="Share" className="p-1.5 rounded hover:bg-emerald-50 text-emerald-600"><Send className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview & Remarks Modal */}
      {previewReport && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 text-sm">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900">{previewReport.title}</h3>
              <button onClick={() => setPreviewReport(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="text-xs text-slate-600">Batch: {previewReport.batch} • Attendance: {previewReport.attendance}% • Test Avg: {previewReport.testAvg}%</div>
            <textarea rows={3} value={remarkText} onChange={(e) => setRemarkText(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" placeholder="Trainer remarks..." />
            <div className="flex justify-end gap-2">
              <button onClick={() => setPreviewReport(null)} className="px-3 py-1.5 text-xs border rounded-lg">Close</button>
              <button
                onClick={() => {
                  setReports((p) => p.map((x) => (x.id === previewReport.id ? { ...x, remarks: remarkText } : x)));
                  setPreviewReport(null);
                  notify('Remarks saved');
                }}
                className="px-4 py-1.5 text-xs bg-emerald-600 text-white rounded-lg font-semibold"
              >
                Save Remarks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
