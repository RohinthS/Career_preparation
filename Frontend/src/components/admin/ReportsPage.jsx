import { useState } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const FUNNEL_DATA = [
  { stage: 'Eligible', count: 420 },
  { stage: 'Applied', count: 310 },
  { stage: 'Shortlisted', count: 184 },
  { stage: 'Interviewed', count: 120 },
  { stage: 'Selected', count: 86 },
];

const TREND_DATA = [
  { month: 'Aug', attendance: 84, creditScore: 68 },
  { month: 'Sep', attendance: 86, creditScore: 72 },
  { month: 'Oct', attendance: 88, creditScore: 75 },
  { month: 'Nov', attendance: 90, creditScore: 79 },
  { month: 'Dec', attendance: 91, creditScore: 82 },
];

const BATCH_COMPARISON = [
  { batch: 'FS-2026-A', placementRate: 24, creditScore: 84, passRate: 86 },
  { batch: 'PY-2026-A', placementRate: 21, creditScore: 81, passRate: 82 },
  { batch: 'DA-2026-A', placementRate: 18, creditScore: 78, passRate: 79 },
  { batch: 'JV-2026-A', placementRate: 15, creditScore: 75, passRate: 74 },
];

const TRAINER_PERF = [
  { trainer: 'Dr. Kavita Rao', completion: 88, avgStudentScore: 82 },
  { trainer: 'Rahul Mehta', completion: 84, avgStudentScore: 80 },
  { trainer: 'Anjali Deshmukh', completion: 91, avgStudentScore: 78 },
];

const SUMMARY_TABS = {
  'By Student': {
    headers: ['Student', 'Batch', 'Attendance', 'Credit Score', 'Status'],
    rows: [
      ['Aarav Sharma', 'FS-2026-A', '94%', '88%', 'Selected'],
      ['Priya Nair', 'DA-2026-A', '88%', '78%', 'Shortlisted'],
      ['Rohan Verma', 'PY-2026-B', '74%', '62%', 'In Progress'],
    ],
  },
  'By Trainer': {
    headers: ['Trainer', 'Assigned Batches', 'Completion Rate', 'Avg Student Score'],
    rows: [
      ['Dr. Kavita Rao', 'PY-2026-A, PY-2026-B', '88%', '82%'],
      ['Rahul Mehta', 'FS-2026-A', '84%', '80%'],
      ['Anjali Deshmukh', 'DA-2026-A', '91%', '78%'],
    ],
  },
  'By Batch': {
    headers: ['Batch', 'Students', 'Placement Rate', 'Avg Credit Score'],
    rows: [
      ['FS-2026-A', '145', '24%', '84%'],
      ['PY-2026-A', '130', '21%', '81%'],
      ['DA-2026-A', '110', '18%', '78%'],
    ],
  },
  'By Company': {
    headers: ['Company', 'Applied', 'Shortlisted', 'Selected'],
    rows: [
      ['TCS Digital', '142', '48', '24'],
      ['Infosys', '198', '62', '31'],
      ['Zoho Corp', '86', '28', '14'],
    ],
  },
};

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('This Quarter');
  const [batchFilter, setBatchFilter] = useState('All');
  const [trainerFilter, setTrainerFilter] = useState('All');
  const [summaryTab, setSummaryTab] = useState('By Student');

  const exportCsv = () => {
    const t = SUMMARY_TABS[summaryTab];
    const csv = [t.headers.join(','), ...t.rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${summaryTab.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {['Last 30 Days', 'This Quarter', 'This Batch', 'Custom'].map((d) => (
            <button
              key={d}
              onClick={() => setDateRange(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                dateRange === d ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Batches</option><option>FS-2026-A</option><option>PY-2026-A</option><option>DA-2026-A</option>
          </select>
          <select value={trainerFilter} onChange={(e) => setTrainerFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Trainers</option><option>Dr. Kavita Rao</option><option>Rahul Mehta</option>
          </select>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="w-3.5 h-3.5" /> Export PDF
          </button>
          <button onClick={exportCsv} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Placement Rate', value: '17.2%', trend: '+2.4%' },
          { label: 'Avg. Attendance & Credit', value: '88% / 79%', trend: '+4.1%' },
          { label: 'Active Students / Trainers', value: '500 / 25', trend: '+12' },
          { label: 'Average Package', value: '7.4 LPA', trend: '+0.8 LPA' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-slate-900">{k.value}</div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3" /> {k.trend}
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Two-Column Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Placement Funnel</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FUNNEL_DATA} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="stage" width={85} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Student Progress &amp; Attendance Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis domain={[50, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="#10b981" strokeWidth={2.5} />
                <Line type="monotone" dataKey="creditScore" name="Credit Score %" stroke="#4f46e5" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Track / Batch Comparison</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BATCH_COMPARISON}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="batch" />
                <YAxis unit="%" />
                <Tooltip />
                <Legend />
                <Bar dataKey="placementRate" name="Placement %" fill="#10b981" />
                <Bar dataKey="creditScore" name="Credit Score %" fill="#4f46e5" />
                <Bar dataKey="passRate" name="Pass %" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Trainer Performance Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TRAINER_PERF}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="trainer" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Bar dataKey="completion" name="Batch Completion %" fill="#8b5cf6" />
                <Bar dataKey="avgStudentScore" name="Avg Student Score %" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Table with Switchable Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-2">
          {Object.keys(SUMMARY_TABS).map((t) => (
            <button
              key={t}
              onClick={() => setSummaryTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                summaryTab === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              {SUMMARY_TABS[summaryTab].headers.map((h) => (
                <th key={h} className="px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {SUMMARY_TABS[summaryTab].rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-5 py-3 text-slate-700">
                    {cIdx === 0 ? <span className="font-semibold text-slate-900">{cell}</span> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
