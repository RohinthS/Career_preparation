import { useEffect, useState } from 'react';
import {
  Download,
  Search,
  Eye,
  FileText,
  MoreVertical,
  X,
  CheckCircle2,
  Trash2,
  Bell,
  MessageSquare,
} from 'lucide-react';
import { ConfirmDialog } from './AdminTableShell';

const STAGES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

const STAGE_COLORS = {
  Applied: 'bg-sky-50 text-sky-700',
  Shortlisted: 'bg-indigo-50 text-indigo-700',
  'Interview Scheduled': 'bg-amber-50 text-amber-700',
  Selected: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
};

export default function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [drawerApp, setDrawerApp] = useState(null);
  const [resumePreviewApp, setResumePreviewApp] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [toast, setToast] = useState('');

  const load = () => {
    setLoading(true);
    fetch('/api/admin/applications')
      .then((r) => r.json())
      .then(setApps)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const updateStage = async (id, status) => {
    await fetch(`/api/admin/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    notify(`Updated stage to ${status}`);
    load();
  };

  const handleBulkStage = async (status) => {
    await Promise.all(
      selectedIds.map((id) =>
        fetch(`/api/admin/applications/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
      )
    );
    notify(`Updated ${selectedIds.length} application(s) to ${status}`);
    setSelectedIds([]);
    load();
  };

  const exportCsv = () => {
    const csv = ['Student,Company,Role,Status,Feedback', ...apps.map((a) => `"${a.student}","${a.company}","${a.role}","${a.status}","${a.recruiterFeedback || ''}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'applications_export.csv';
    a.click();
  };

  const filtered = apps.filter((a) => {
    if (tab !== 'All' && a.status !== tab) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        a.student?.toLowerCase().includes(q) ||
        a.company?.toLowerCase().includes(q) ||
        a.role?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...STAGES].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button onClick={() => notify('Downloading shortlisted resumes ZIP...')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
            <Download className="w-3.5 h-3.5" /> Shortlisted Resumes
          </button>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{apps.length}</div><div className="text-xs text-slate-500">Total Applied</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">{apps.filter((a) => a.status === 'Shortlisted').length}</div><div className="text-xs text-slate-500">Shortlisted</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{apps.filter((a) => a.status === 'Interview Scheduled').length}</div><div className="text-xs text-slate-500">In Interview</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{apps.filter((a) => a.status === 'Selected').length}</div><div className="text-xs text-slate-500">Selected / Offered</div></div>
      </div>

      {/* Search + Bulk Actions */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student, company, role..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
          </div>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">{selectedIds.length} selected:</span>
              <button onClick={() => handleBulkStage('Shortlisted')} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold">Shortlist</button>
              <button onClick={() => handleBulkStage('Interview Scheduled')} className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold">Schedule Interview</button>
              <button onClick={exportCsv} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">Export</button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading applications...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No applications found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3"><input type="checkbox" onChange={(e) => setSelectedIds(e.target.checked ? filtered.map((f) => f.id) : [])} /></th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Job &amp; Company</th>
                  <th className="px-4 py-3">Readiness</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3"><input type="checkbox" checked={selectedIds.includes(app.id)} onChange={() => toggleSelect(app.id)} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {app.student?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{app.student}</div>
                          <div className="text-xs text-slate-400">FS-2026-A • {app.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{app.role}</div>
                      <div className="text-xs text-slate-400">{app.company}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-emerald-600">84%</span> • 92% Att.
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={app.status}
                        onChange={(e) => updateStage(app.id, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border-0 cursor-pointer ${STAGE_COLORS[app.status] || 'bg-slate-100 text-slate-700'}`}
                      >
                        {STAGES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 relative">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setResumePreviewApp(app)} title="Resume Preview" className="p-1.5 rounded hover:bg-slate-100 text-indigo-600"><FileText className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setDrawerApp(app)} title="Candidate Review" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setOpenMenuId(openMenuId === app.id ? null : app.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><MoreVertical className="w-3.5 h-3.5" /></button>
                      </div>
                      {openMenuId === app.id && (
                        <div className="absolute right-4 top-10 z-20 w-36 bg-white rounded-xl shadow-lg border border-slate-200 py-1 text-xs">
                          <button onClick={() => { setOpenMenuId(null); setDrawerApp(app); }} className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"><MessageSquare className="w-3.5 h-3.5" /> Add Note</button>
                          <button onClick={() => { setOpenMenuId(null); notify(`Notification sent to ${app.student}`); }} className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"><Bell className="w-3.5 h-3.5" /> Notify</button>
                          <button onClick={() => { setOpenMenuId(null); setConfirmDelete(app); }} className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Candidate Review Slide-Over Drawer */}
      {drawerApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900">{drawerApp.student}</h3>
                <p className="text-xs text-slate-500">{drawerApp.role} • {drawerApp.company}</p>
              </div>
              <button onClick={() => setDrawerApp(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Eligible: Readiness 84%, Attendance 92%, Module Tests Passed</div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><strong>Recruiter Feedback:</strong> {drawerApp.recruiterFeedback || 'No remarks yet.'}</div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Add Private Admin Remark</label>
              <textarea rows={2} value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Enter note..." className="w-full px-3 py-2 text-sm border rounded-lg" />
              <button
                onClick={async () => {
                  await fetch(`/api/admin/applications/${drawerApp.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ recruiterFeedback: noteInput }),
                  });
                  setNoteInput('');
                  notify('Remark saved');
                  setDrawerApp(null);
                  load();
                }}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
              >
                Save Remark
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline Resume Preview Modal */}
      {resumePreviewApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-bold text-slate-900">Resume Preview — {resumePreviewApp.student}</h3><button onClick={() => setResumePreviewApp(null)}><X className="w-4 h-4" /></button></div>
            <div className="p-8 bg-slate-50 rounded-xl border border-slate-200">
              <FileText className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
              <div className="text-sm font-semibold">{resumePreviewApp.student.replace(/\s+/g, '_')}_Resume.pdf</div>
              <div className="text-xs text-slate-500 mt-1">Submitted for {resumePreviewApp.company}</div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Application"
        message={`Delete application from ${confirmDelete?.student}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          await fetch(`/api/admin/applications/${confirmDelete.id}`, { method: 'DELETE' });
          setConfirmDelete(null);
          notify('Application deleted');
          load();
        }}
      />
    </div>
  );
}
