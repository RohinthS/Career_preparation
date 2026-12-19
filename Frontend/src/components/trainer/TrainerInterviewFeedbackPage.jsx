import { useState } from 'react';
import { Search, Edit2, Eye, X, CheckCircle2 } from 'lucide-react';

const INITIAL_FEEDBACKS = [
  { id: 'IF-1', student: 'Aarav Sharma', batch: 'PY-2026-A', type: 'Technical', date: '2026-12-17', score: 88, readiness: 'Placement Ready', visibility: 'Published', rubric: { tech: 4.5, ps: 4.4, comm: 4.2, conf: 4.5 }, strengths: 'Strong DSA & clean code.', improve: 'Discuss edge cases earlier.', nextSteps: 'Attempt Tier-1 mock drive.', followUp: false },
  { id: 'IF-2', student: 'Priya Nair', batch: 'PY-2026-B', type: 'HR', date: '2026-12-18', score: null, readiness: 'Pending Feedback', visibility: 'Pending', rubric: { tech: 3, ps: 3, comm: 4, conf: 3.5 }, strengths: '', improve: '', nextSteps: '', followUp: false },
  { id: 'IF-3', student: 'Rohan Verma', batch: 'FS-2026-A', type: 'System Design', date: '2026-12-16', score: 52, readiness: 'Retake Recommended', visibility: 'Draft', rubric: { tech: 2.5, ps: 2.5, comm: 3, conf: 2.5 }, strengths: 'Good enthusiasm.', improve: 'Review caching & DB indexing.', nextSteps: 'Complete System Design module.', followUp: true },
];

export default function TrainerInterviewFeedbackPage({ selectedBatch = 'All' }) {
  const [items, setItems] = useState(INITIAL_FEEDBACKS);
  const [tab, setTab] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [drawerItem, setDrawerItem] = useState(null);
  const [rubric, setRubric] = useState({ tech: 4, ps: 4, comm: 4, conf: 4 });
  const [strengths, setStrengths] = useState('');
  const [improve, setImprove] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [followUp, setFollowUp] = useState(false);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const openDrawer = (item) => {
    setDrawerItem(item);
    setRubric(item.rubric || { tech: 4, ps: 4, comm: 4, conf: 4 });
    setStrengths(item.strengths || '');
    setImprove(item.improve || '');
    setNextSteps(item.nextSteps || '');
    setFollowUp(!!item.followUp);
  };

  const overallPct = Math.round(((rubric.tech + rubric.ps + rubric.comm + rubric.conf) / 20) * 100);
  const creditsAwarded = Math.round(overallPct / 5);

  const saveEvaluation = (visibility) => {
    const readiness = overallPct >= 75 ? 'Placement Ready' : overallPct >= 60 ? 'Needs Improvement' : 'Retake Recommended';
    setItems((prev) =>
      prev.map((x) =>
        x.id === drawerItem.id
          ? { ...x, score: overallPct, readiness, visibility, rubric, strengths, improve, nextSteps, followUp }
          : x
      )
    );
    notify(visibility === 'Published' ? `Published feedback (${overallPct}%) to ${drawerItem.student}` : `Saved draft for ${drawerItem.student}`);
    setDrawerItem(null);
  };

  const filtered = items.filter((i) => {
    if (selectedBatch !== 'All' && i.batch !== selectedBatch) return false;
    if (tab === 'Pending Feedback' && i.visibility !== 'Pending') return false;
    if (tab === 'Drafts' && i.visibility !== 'Draft') return false;
    if (tab === 'Published to Student' && i.visibility !== 'Published') return false;
    if (tab === 'Needs Retake' && i.readiness !== 'Retake Recommended') return false;
    if (typeFilter !== 'All' && i.type !== typeFilter) return false;
    if (search.trim()) return i.student.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{items.filter((i) => i.visibility === 'Pending').length}</div><div className="text-xs text-slate-500">Pending Reviews</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{items.filter((i) => i.visibility === 'Published').length}</div><div className="text-xs text-slate-500">Evaluations Submitted</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">78%</div><div className="text-xs text-slate-500">Avg. Readiness Score</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-rose-600">{items.filter((i) => i.readiness === 'Retake Recommended').length}</div><div className="text-xs text-slate-500">Flagged for Retake</div></div>
      </div>

      {/* Tabs & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending Feedback', 'Drafts', 'Published to Student', 'Needs Retake'].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-48"><Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." className="w-full pl-8 pr-2 py-1 text-xs border rounded-lg" /></div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-xs border rounded-lg px-2 py-1 bg-white"><option value="All">All Types</option><option>Technical</option><option>HR</option><option>System Design</option></select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Readiness</th><th className="px-4 py-3">Visibility</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {item.student.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div><div className="font-semibold text-slate-900">{item.student}</div><div className="text-xs text-slate-400">{item.batch}</div></div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-medium">{item.type}</span></td>
                  <td className="px-4 py-3 text-xs">{item.date}</td>
                  <td className="px-4 py-3 font-bold">{item.score !== null ? `${item.score}%` : '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      item.readiness === 'Placement Ready' ? 'bg-emerald-50 text-emerald-700' : item.readiness === 'Retake Recommended' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                    }`}>{item.readiness}</span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-600">{item.visibility}</td>
                  <td className="px-4 py-3 flex items-center gap-1">
                    <button onClick={() => openDrawer(item)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold">
                      <Edit2 className="w-3.5 h-3.5" /> {item.visibility === 'Pending' ? 'Evaluate' : 'Edit'}
                    </button>
                    <button onClick={() => openDrawer(item)} title="Preview" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Evaluation Drawer */}
      {drawerItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex justify-between items-center border-b pb-3">
              <div><h3 className="font-bold text-slate-900">Evaluate — {drawerItem.student}</h3><p className="text-xs text-slate-500">{drawerItem.type} • {drawerItem.batch}</p></div>
              <button onClick={() => setDrawerItem(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Standardized Rubric (/5 each)</span>
                <span className="text-sm font-bold text-emerald-700">{overallPct}% (+{creditsAwarded} credits)</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { key: 'tech', label: 'Technical Knowledge' },
                  { key: 'ps', label: 'Problem-Solving' },
                  { key: 'comm', label: 'Communication' },
                  { key: 'conf', label: 'Confidence' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="font-semibold text-slate-600">{f.label}</label>
                    <input type="number" min="1" max="5" step="0.5" value={rubric[f.key]} onChange={(e) => setRubric({ ...rubric, [f.key]: Math.min(5, Math.max(1, Number(e.target.value))) })} className="w-full mt-1 px-2.5 py-1.5 bg-white border rounded-lg" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">Strengths</label><textarea rows={2} value={strengths} onChange={(e) => setStrengths(e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">Areas to Improve</label><textarea rows={2} value={improve} onChange={(e) => setImprove(e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">Recommended Next Steps</label><textarea rows={2} value={nextSteps} onChange={(e) => setNextSteps(e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
              <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={followUp} onChange={(e) => setFollowUp(e.target.checked)} /> Recommend a follow-up mock session</label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button onClick={() => saveEvaluation('Draft')} className="px-4 py-2 rounded-lg border text-xs font-semibold">Save as Draft</button>
              <button onClick={() => saveEvaluation('Published')} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Publish to Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
