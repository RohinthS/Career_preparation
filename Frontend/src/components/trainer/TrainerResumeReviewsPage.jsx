import { useState, useEffect } from 'react';
import { Search, Eye, Download, History, X, FileText, Check, AlertCircle } from 'lucide-react';

const INITIAL_RESUMES = [
  { id: 'TR-1', student: 'Aarav Sharma', batch: 'PY-2026-A', fileName: 'Aarav_Sharma_Resume.pdf', version: 'v2', date: '2026-12-16', targetRole: 'Software Engineer', score: 88, status: 'Approved', strengths: 'Quantified project impact.', changes: '' },
  { id: 'TR-2', student: 'Priya Nair', batch: 'PY-2026-B', fileName: 'Priya_Nair_Resume.pdf', version: 'v1', date: '2026-12-18', targetRole: 'Data Analyst', score: 72, status: 'Pending Review', strengths: 'Clean layout.', changes: 'Clarify internship metrics.' },
  { id: 'TR-3', student: 'Rohan Verma', batch: 'FS-2026-A', fileName: 'Rohan_Verma_Resume.pdf', version: 'v1', date: '2026-12-17', targetRole: 'Full Stack Developer', score: 58, status: 'Revisions Requested', strengths: 'Good skills list.', changes: 'Add GitHub links and 2 projects.' },
];

const CHECKLIST_ITEMS = ['Formatting', 'Contact & Links', 'Education', 'Project Metrics', 'Technical Skills', 'Grammar'];

export default function TrainerResumeReviewsPage({ selectedBatch }) {
  const [resumes, setResumes] = useState(INITIAL_RESUMES);
  const [tab, setTab] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [reviewing, setReviewing] = useState(null);
  const [checklist, setChecklist] = useState({ Formatting: true, 'Contact & Links': true, Education: true, 'Project Metrics': false, 'Technical Skills': true, Grammar: true });
  const [score, setScore] = useState(80);
  const [strengths, setStrengths] = useState('');
  const [changes, setChanges] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetch('/api/admin/resumes')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((d) => ({
            id: d.id || `TR-${Date.now()}`,
            student: d.studentName || d.student || 'Student',
            batch: d.batch || 'PY-2026-A',
            fileName: d.fileName || 'Resume.pdf',
            version: d.version || 'v1',
            date: d.date || new Date().toISOString().slice(0, 10),
            targetRole: d.targetRole || 'Software Engineer',
            score: d.score || 0,
            status: d.status || 'Pending Review',
            strengths: d.strengths || '',
            changes: d.suggestions || d.changes || '',
            note: d.note || '',
          }));
          setResumes((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            return [...mapped.filter((m) => !existingIds.has(m.id)), ...prev];
          });
        }
      })
      .catch(() => {});
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const openReview = (r) => {
    setReviewing(r);
    setScore(r.score || 75);
    setStrengths(r.strengths || '');
    setChanges(r.changes || '');
  };

  const submitDecision = (status) => {
    setResumes((prev) => prev.map((r) => (r.id === reviewing.id ? { ...r, status, score, strengths, changes } : r)));
    fetch(`/api/admin/resumes/${reviewing.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, score, strengths, suggestions: changes }),
    }).catch(() => {});
    notify(`Resume for ${reviewing.student} marked as ${status} (${score}/100)`);
    setReviewing(null);
  };

  const filtered = resumes.filter((r) => {
    if (selectedBatch !== 'All' && r.batch !== selectedBatch) return false;
    if (tab === 'Drafts' && r.status !== 'Draft') return false;
    if (!['All', 'Drafts'].includes(tab) && r.status !== tab) return false;
    if (roleFilter !== 'All' && r.targetRole !== roleFilter) return false;
    if (search.trim()) return r.student.toLowerCase().includes(search.toLowerCase()) || r.fileName.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{resumes.filter((r) => r.status === 'Pending Review').length}</div><div className="text-xs text-slate-500">Pending Reviews</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">{resumes.length}</div><div className="text-xs text-slate-500">Reviewed This Week</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{resumes.filter((r) => r.status === 'Approved').length}</div><div className="text-xs text-slate-500">Approved / Placement Ready</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-rose-600">{resumes.filter((r) => r.status === 'Revisions Requested').length}</div><div className="text-xs text-slate-500">Revisions Requested</div></div>
      </div>

      {/* Tabs & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending Review', 'Revisions Requested', 'Approved', 'Drafts'].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-48"><Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or file..." className="w-full pl-8 pr-2 py-1 text-xs border rounded-lg" /></div>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="text-xs border rounded-lg px-2 py-1 bg-white">
              <option value="All">All Roles</option><option>Software Engineer</option><option>Data Analyst</option><option>Full Stack Developer</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Resume File</th><th className="px-4 py-3">Target Role</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {r.student.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div><div className="font-semibold text-slate-900">{r.student}</div><div className="text-xs text-slate-400">{r.batch}</div></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs"><div className="font-medium text-indigo-600">{r.fileName}</div><div className="text-slate-400">{r.version} • {r.date}</div></td>
                  <td className="px-4 py-3 text-xs">{r.targetRole}</td>
                  <td className="px-4 py-3 font-bold">{r.score}/100</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      r.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : r.status === 'Pending Review' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                    }`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 flex items-center gap-1">
                    <button onClick={() => openReview(r)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"><Eye className="w-3.5 h-3.5" /> Review</button>
                    <button onClick={() => notify(`Downloading ${r.fileName}`)} title="Download" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Download className="w-3.5 h-3.5" /></button>
                    <button onClick={() => notify(`Version history: ${r.version} uploaded on ${r.date}`)} title="History" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><History className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Centered Two-Panel Review Modal */}
      {reviewing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <div><h3 className="font-bold text-slate-900">Resume Review — {reviewing.student}</h3><p className="text-xs text-slate-500">{reviewing.fileName} ({reviewing.version}) • {reviewing.targetRole}</p></div>
              <button onClick={() => setReviewing(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0 overflow-hidden">
              {/* Left: PDF Preview */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-center min-h-[320px]">
                <FileText className="w-12 h-12 text-emerald-600 mb-2" />
                <div className="font-bold text-sm text-slate-900">{reviewing.fileName}</div>
                <div className="text-xs text-slate-500 mt-1">Embedded PDF Preview</div>
                <button onClick={() => notify(`Downloading ${reviewing.fileName}`)} className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white text-xs font-semibold"><Download className="w-3.5 h-3.5" /> Download PDF</button>
              </div>

              <div className="space-y-4 overflow-y-auto pr-1">
                {reviewing.note && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                    <strong>Student Note:</strong> {reviewing.note}
                  </div>
                )}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Score (0–100)</span>
                    <div className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <input type="number" min="0" max="100" value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-16 px-2 py-1 border border-slate-200 rounded-lg bg-white text-center" />
                      <span>/ 100</span>
                    </div>
                  </div>
                  <input type="range" min="0" max="100" value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-full accent-emerald-600" />
                </div>
                <div className="text-xs font-bold text-slate-700">Evaluation Checklist</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {CHECKLIST_ITEMS.map((item) => (
                    <label key={item} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                      <input type="checkbox" checked={!!checklist[item]} onChange={() => setChecklist((c) => ({ ...c, [item]: !c[item] }))} />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Strengths</label><textarea rows={2} value={strengths} onChange={(e) => setStrengths(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Required Changes / Suggestions</label><textarea rows={2} value={changes} onChange={(e) => setChanges(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-white sticky bottom-0 flex flex-wrap justify-end gap-2">
              <button onClick={() => submitDecision('Draft')} className="px-4 py-2 rounded-lg border text-xs font-semibold">Save as Draft</button>
              <button onClick={() => submitDecision('Revisions Requested')} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"><AlertCircle className="w-3.5 h-3.5" /> Request Revisions</button>
              <button onClick={() => submitDecision('Approved')} className="inline-flex items-center gap-1 px-5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><Check className="w-3.5 h-3.5" /> Approve Resume</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
