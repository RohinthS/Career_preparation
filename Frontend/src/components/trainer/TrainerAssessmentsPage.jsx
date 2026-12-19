import { useState } from 'react';
import { Plus, Eye, Edit2, MoreVertical, Search, X, Copy, Trash2, Send, Upload } from 'lucide-react';

const INITIAL_ASSESSMENTS = [
  { id: 'TA-1', title: 'Python Arrays & Strings Module Test', module: 'Arrays & Strings', type: 'Module Test', batch: 'PY-2026-A', schedule: '2026-12-18 10:00 (60m)', submitted: 32, total: 35, avgScore: 82, passRate: 88, status: 'Needs Grading', maxMarks: 100, passMarks: 40 },
  { id: 'TA-2', title: 'OOP Mastery Coding Exam', module: 'OOP in Python', type: 'Coding Exam', batch: 'PY-2026-B', schedule: '2026-12-20 14:00 (90m)', submitted: 0, total: 25, avgScore: 0, passRate: 0, status: 'Upcoming', maxMarks: 100, passMarks: 45 },
  { id: 'TA-3', title: 'React Hooks Quick Quiz', module: 'Hooks & State', type: 'Quiz', batch: 'FS-2026-A', schedule: '2026-12-15 11:00 (30m)', submitted: 18, total: 18, avgScore: 79, passRate: 83, status: 'Completed', maxMarks: 50, passMarks: 25 },
];

const SAMPLE_ATTEMPTS = [
  { id: 'AT-1', student: 'Aarav Sharma', marks: 88, feedback: 'Strong problem solving.', status: 'Evaluated' },
  { id: 'AT-2', student: 'Priya Nair', marks: 62, feedback: 'Review edge cases.', status: 'Pending' },
  { id: 'AT-3', student: 'Rohan Verma', marks: 0, feedback: 'Absent', status: 'Absent' },
];

export default function TrainerAssessmentsPage({ selectedBatch }) {
  const [assessments, setAssessments] = useState(INITIAL_ASSESSMENTS);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [gradingItem, setGradingItem] = useState(null);
  const [attempts, setAttempts] = useState(SAMPLE_ATTEMPTS);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    title: '',
    instructions: '',
    type: 'Module Test',
    module: 'Arrays & Strings',
    batch: 'PY-2026-A',
    duration: 60,
    maxMarks: 100,
    passMarks: 40,
    credits: 15,
    startWindow: '2026-12-22T10:00',
    endWindow: '2026-12-22T12:00',
    autoGrade: true,
    publishImmediately: false,
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const filtered = assessments.filter((a) => {
    if (selectedBatch !== 'All' && a.batch !== selectedBatch) return false;
    if (tab !== 'All' && a.status !== tab) return false;
    if (typeFilter !== 'All' && a.type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return a.title.toLowerCase().includes(q) || a.module.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    setAssessments((prev) => [
      {
        id: `TA-${Date.now().toString().slice(-3)}`,
        title: form.title,
        module: form.module,
        type: form.type,
        batch: form.batch,
        schedule: `${form.startWindow.replace('T', ' ')} (${form.duration}m)`,
        submitted: 0,
        total: 30,
        avgScore: 0,
        passRate: 0,
        status: 'Upcoming',
        maxMarks: form.maxMarks,
        passMarks: form.passMarks,
      },
      ...prev,
    ]);
    setCreateOpen(false);
    notify(`Created assessment "${form.title}"`);
    setForm({ ...form, title: '', instructions: '' });
  };

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Upcoming', 'Live', 'Needs Grading', 'Completed', 'Draft'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tab === t ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" /> Create Assessment
        </button>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{assessments.length}</div><div className="text-xs text-slate-500">Active Assessments</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{assessments.filter((a) => a.status === 'Needs Grading').length}</div><div className="text-xs text-slate-500">Pending Evaluations</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">85%</div><div className="text-xs text-slate-500">Avg. Pass Rate</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">80%</div><div className="text-xs text-slate-500">Avg. Score</div></div>
      </div>

      {/* Search & Filter Bar + Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search assessment or module..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Types</option><option>Module Test</option><option>Quiz</option><option>Coding Exam</option><option>Mock Interview</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Assessment &amp; Module</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Schedule Window</th><th className="px-4 py-3">Submissions</th><th className="px-4 py-3">Avg / Pass %</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => {
                const pct = a.total ? Math.round((a.submitted / a.total) * 100) : 0;
                return (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3"><div className="font-semibold text-slate-900">{a.title}</div><div className="text-xs text-slate-400">{a.module}</div></td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-medium">{a.type}</span></td>
                    <td className="px-4 py-3 text-xs font-medium">{a.batch}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{a.schedule}</td>
                    <td className="px-4 py-3">
                      <div className="w-28">
                        <div className="text-[11px] text-slate-500 mb-0.5">{a.submitted} / {a.total} submitted</div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} /></div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{a.avgScore}% / {a.passRate}%</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${a.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : a.status === 'Needs Grading' ? 'bg-amber-50 text-amber-700' : 'bg-sky-50 text-sky-700'}`}>{a.status}</span></td>
                    <td className="px-4 py-3 relative">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setGradingItem(a)} title="Evaluate / Results" className="p-1.5 rounded hover:bg-slate-100 text-emerald-600"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => notify(`Editing "${a.title}"`)} title="Edit" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setOpenMenuId(openMenuId === a.id ? null : a.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><MoreVertical className="w-3.5 h-3.5" /></button>
                      </div>
                      {openMenuId === a.id && (
                        <div className="absolute right-4 top-10 z-20 w-40 bg-white rounded-xl shadow-lg border border-slate-200 py-1 text-xs">
                          <button onClick={() => { setAssessments((p) => [{ ...a, id: `TA-${Date.now()}`, title: `${a.title} (Copy)`, status: 'Draft' }, ...p]); setOpenMenuId(null); }} className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"><Copy className="w-3.5 h-3.5" /> Duplicate</button>
                          <button onClick={() => { setAssessments((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'Completed' } : x))); setOpenMenuId(null); notify('Results published to Student Portal!'); }} className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"><Send className="w-3.5 h-3.5 text-emerald-600" /> Publish Results</button>
                          <button onClick={() => { setAssessments((p) => p.filter((x) => x.id !== a.id)); setOpenMenuId(null); notify('Deleted'); }} className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Assessment Slide-Over Drawer */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900">Create Assessment</h3>
              <button onClick={() => setCreateOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <input required placeholder="Assessment Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <textarea rows={2} placeholder="Instructions..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <div className="grid grid-cols-2 gap-2">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3 py-2 border rounded-lg bg-white"><option>Module Test</option><option>Quiz</option><option>Coding Exam</option><option>Mock Interview</option></select>
                <input placeholder="Target Batch" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="px-3 py-2 border rounded-lg" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" placeholder="Duration (m)" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} className="px-2 py-2 text-xs border rounded-lg" />
                <input type="number" placeholder="Total Marks" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: Number(e.target.value) })} className="px-2 py-2 text-xs border rounded-lg" />
                <input type="number" placeholder="Pass Marks" value={form.passMarks} onChange={(e) => setForm({ ...form, passMarks: Number(e.target.value) })} className="px-2 py-2 text-xs border rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="block text-[11px] font-semibold text-slate-600 mb-1">Start Window</label><input type="datetime-local" value={form.startWindow} onChange={(e) => setForm({ ...form, startWindow: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg" /></div>
                <div><label className="block text-[11px] font-semibold text-slate-600 mb-1">End Window</label><input type="datetime-local" value={form.endWindow} onChange={(e) => setForm({ ...form, endWindow: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg" /></div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer"><Upload className="w-3.5 h-3.5 text-emerald-600" /> Upload Question File (Optional)<input type="file" className="hidden" /></label>
              <div className="flex flex-wrap gap-4 text-xs pt-1">
                <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.autoGrade} onChange={(e) => setForm({ ...form, autoGrade: e.target.checked })} /> Auto-Grade</label>
                <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.publishImmediately} onChange={(e) => setForm({ ...form, publishImmediately: e.target.checked })} /> Publish Results Immediately</label>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 text-xs border rounded-lg">Cancel</button>
                <button type="submit" className="px-5 py-2 text-xs bg-emerald-600 text-white rounded-lg font-semibold">Create Assessment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Split-View Grading Drawer */}
      {gradingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div><h3 className="font-bold text-slate-900">Evaluate — {gradingItem.title}</h3><p className="text-xs text-slate-500">{gradingItem.batch} • Max Marks: {gradingItem.maxMarks}</p></div>
              <button onClick={() => setGradingItem(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              {attempts.map((att) => (
                <div key={att.id} className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{att.student}</div>
                    <div className="text-slate-500">Marks: <strong>{att.marks}/{gradingItem.maxMarks}</strong> • {att.feedback}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold">{att.status}</span>
                    <button onClick={() => { setAttempts((p) => p.map((x) => (x.id === att.id ? { ...x, status: 'Evaluated' } : x))); notify(`Evaluated ${att.student}`); }} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold">Approve</button>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => { notify('Final scores published to Student Portal!'); setGradingItem(null); }} className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
              Publish Final Scores to Student Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
