import { useState } from 'react';
import { Plus, Calendar, List, Video, Edit2, MoreVertical, Search, X } from 'lucide-react';

const INITIAL_SESSIONS = [
  { id: 'MI-1', student: 'Aarav Sharma', batch: 'PY-2026-A', type: 'Technical', date: '2026-12-18', time: '10:30 AM', mode: 'Online', link: 'https://meet.careerprep.edu/mi-1', status: 'Completed', score: 88 },
  { id: 'MI-2', student: 'Priya Nair', batch: 'PY-2026-B', type: 'HR', date: '2026-12-19', time: '12:00 PM', mode: 'Online', link: 'https://meet.careerprep.edu/mi-2', status: 'Scheduled', score: null },
  { id: 'MI-3', student: 'Rohan Verma', batch: 'FS-2026-A', type: 'System Design', date: '2026-12-17', time: '03:00 PM', mode: 'In-Person', link: 'Room 204', status: 'Pending Feedback', score: null },
];

export default function TrainerMockSchedulePage({ selectedBatch }) {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [view, setView] = useState('list');
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [evalSession, setEvalSession] = useState(null);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    student: 'Aarav Sharma',
    batch: 'PY-2026-A',
    type: 'Technical',
    date: '2026-12-22',
    time: '11:00 AM',
    mode: 'Online',
    link: 'https://meet.careerprep.edu/mock',
  });

  const [evalForm, setEvalForm] = useState({ tech: 4, comm: 4, ps: 4, credits: 10, notes: '' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const filtered = sessions.filter((s) => {
    if (selectedBatch !== 'All' && s.batch !== selectedBatch) return false;
    if (tab === 'Upcoming' && s.status !== 'Scheduled') return false;
    if (tab !== 'All' && tab !== 'Upcoming' && s.status !== tab) return false;
    if (typeFilter !== 'All' && s.type !== typeFilter) return false;
    if (modeFilter !== 'All' && s.mode !== modeFilter) return false;
    if (search.trim()) return s.student.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  const handleSchedule = (e) => {
    e.preventDefault();
    setSessions((p) => [{ id: `MI-${Date.now().toString().slice(-3)}`, ...form, status: 'Scheduled', score: null }, ...p]);
    setScheduleOpen(false);
    notify(`Scheduled ${form.type} mock interview for ${form.student}`);
  };

  const handleSaveEval = (e) => {
    e.preventDefault();
    const overall = Math.round(((evalForm.tech + evalForm.comm + evalForm.ps) / 15) * 100);
    setSessions((p) => p.map((s) => (s.id === evalSession.id ? { ...s, status: 'Completed', score: overall } : s)));
    setEvalSession(null);
    notify(`Published evaluation (${overall}%) for ${evalSession.student}`);
  };

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-slate-200 p-0.5 text-xs">
          <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-md inline-flex items-center gap-1 ${view === 'list' ? 'bg-white font-semibold' : ''}`}><List className="w-3.5 h-3.5" /> List View</button>
          <button onClick={() => setView('calendar')} className={`px-3 py-1.5 rounded-md inline-flex items-center gap-1 ${view === 'calendar' ? 'bg-white font-semibold' : ''}`}><Calendar className="w-3.5 h-3.5" /> Calendar View</button>
        </div>
        <button onClick={() => setScheduleOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" /> Schedule Mock Interview
        </button>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-sky-600">{sessions.filter((s) => s.status === 'Scheduled').length}</div><div className="text-xs text-slate-500">Upcoming Sessions</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{sessions.filter((s) => s.status === 'Completed').length}</div><div className="text-xs text-slate-500">Completed This Week</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{sessions.filter((s) => s.status === 'Pending Feedback').length}</div><div className="text-xs text-slate-500">Pending Feedback</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">82%</div><div className="text-xs text-slate-500">Avg. Readiness Score</div></div>
      </div>

      {/* Status Tabs & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Upcoming', 'Completed', 'Pending Feedback', 'No-Show', 'Cancelled'].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`px-3 py-1 rounded-lg text-xs font-semibold ${tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-48"><Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." className="w-full pl-8 pr-2 py-1 text-xs border rounded-lg" /></div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-xs border rounded-lg px-2 py-1 bg-white"><option value="All">All Types</option><option>Technical</option><option>HR</option><option>System Design</option></select>
            <select value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} className="text-xs border rounded-lg px-2 py-1 bg-white"><option value="All">All Modes</option><option>Online</option><option>In-Person</option></select>
          </div>
        </div>

        {view === 'list' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Date &amp; Time</th><th className="px-4 py-3">Mode / Venue</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3"><div className="font-semibold text-slate-900">{s.student}</div><div className="text-xs text-slate-400">{s.batch}</div></td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-medium">{s.type}</span></td>
                    <td className="px-4 py-3 text-xs">{s.date} • {s.time}</td>
                    <td className="px-4 py-3 text-xs">{s.mode} • <span className="text-indigo-600">{s.link}</span></td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${s.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : s.status === 'Scheduled' ? 'bg-sky-50 text-sky-700' : s.status === 'Pending Feedback' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`}>{s.status}</span></td>
                    <td className="px-4 py-3 relative flex items-center gap-1">
                      <button onClick={() => notify(`Joining ${s.student}'s session...`)} title="Join / Start" className="p-1.5 rounded hover:bg-slate-100 text-sky-600"><Video className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setEvalSession(s)} title="Add Feedback / Score" className="p-1.5 rounded hover:bg-slate-100 text-emerald-600"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setOpenMenuId(openMenuId === s.id ? null : s.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><MoreVertical className="w-3.5 h-3.5" /></button>
                      {openMenuId === s.id && (
                        <div className="absolute right-4 top-10 z-20 w-36 bg-white rounded-xl shadow-lg border py-1 text-xs">
                          <button onClick={() => { setSessions((p) => p.map((x) => (x.id === s.id ? { ...x, status: 'No-Show' } : x))); setOpenMenuId(null); }} className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600">Mark No-Show</button>
                          <button onClick={() => { setSessions((p) => p.map((x) => (x.id === s.id ? { ...x, status: 'Cancelled' } : x))); setOpenMenuId(null); }} className="w-full px-3 py-2 text-left hover:bg-slate-50">Cancel Session</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {filtered.map((s) => (
              <div key={s.id} className="p-4 rounded-xl border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-emerald-600">{s.date} • {s.time}</div>
                <div className="font-semibold text-slate-900">{s.student}</div>
                <div className="text-xs text-slate-500">{s.type} ({s.mode})</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Centered Schedule Mock Interview Dialog */}
      {scheduleOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Schedule Mock Interview</h3>
                <p className="text-xs text-slate-500">Book a session and sync it to the student&apos;s Mock Interviews schedule</p>
              </div>
              <button type="button" onClick={() => setScheduleOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSchedule} className="p-6 space-y-4 overflow-y-auto flex-1 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student <span className="text-rose-500">*</span></label>
                <input required placeholder="Search or enter student name..." value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"><option>Technical</option><option>HR</option><option>System Design</option></select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mode</label>
                  <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"><option>Online</option><option>In-Person</option></select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                  <input placeholder="e.g. 11:00 AM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (mins)</label>
                  <input type="number" defaultValue={45} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {form.mode === 'Online' ? 'Meeting Link (URL)' : 'Room / Venue'}
                </label>
                <input
                  placeholder={form.mode === 'Online' ? 'https://meet.careerprep.edu/...' : 'e.g. Room 204, Placement Block'}
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Focus Topics / Preparation Notes (Optional)</label>
                <textarea rows={2} placeholder="e.g. Arrays, OOP, STAR behavioral questions..." className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 sticky bottom-0 bg-white">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" defaultChecked /> Notify student
                </label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setScheduleOpen(false)} className="px-4 py-2 text-xs border border-slate-200 rounded-lg font-semibold text-slate-700">Cancel</button>
                  <button type="submit" className="px-5 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Schedule &amp; Notify Student</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluation Drawer */}
      {evalSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-slate-900">Evaluate — {evalSession.student}</h3><button onClick={() => setEvalSession(null)}><X className="w-5 h-5" /></button></div>
            <form onSubmit={handleSaveEval} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div><label className="font-semibold">Technical (/5)</label><input type="number" min="1" max="5" value={evalForm.tech} onChange={(e) => setEvalForm({ ...evalForm, tech: Number(e.target.value) })} className="w-full mt-1 px-2 py-1.5 border rounded" /></div>
                <div><label className="font-semibold">Comm. (/5)</label><input type="number" min="1" max="5" value={evalForm.comm} onChange={(e) => setEvalForm({ ...evalForm, comm: Number(e.target.value) })} className="w-full mt-1 px-2 py-1.5 border rounded" /></div>
                <div><label className="font-semibold">Problem (/5)</label><input type="number" min="1" max="5" value={evalForm.ps} onChange={(e) => setEvalForm({ ...evalForm, ps: Number(e.target.value) })} className="w-full mt-1 px-2 py-1.5 border rounded" /></div>
              </div>
              <textarea rows={3} placeholder="Actionable improvement notes..." value={evalForm.notes} onChange={(e) => setEvalForm({ ...evalForm, notes: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Publish Feedback &amp; Score</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
