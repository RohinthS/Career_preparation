import { useEffect, useState } from 'react';
import { Plus, ChevronRight, ChevronDown, FolderTree, Trash2, Eye, Send, X, Search, Globe, Lock, RefreshCw, Clock, KeyRound } from 'lucide-react';
import AdminTableShell, { ConfirmDialog } from './AdminTableShell';

export function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', duration: '12 Weeks', description: '', status: 'Published', category: 'Technical' });

  const load = () => {
    fetch('/api/admin/courses').then((r) => r.json()).then(setCourses);
  };
  useEffect(() => {
    load();
  }, []);

  const totalSubjects = courses.reduce((a, c) => a + (c.subjects?.length || 0), 0);
  const totalTopics = courses.reduce((a, c) => a + (c.subjects || []).reduce((sa, s) => sa + (s.topics?.length || 0), 0), 0);
  const publishedCount = courses.filter((c) => c.status === 'Published').length;

  const filtered = courses.filter(
    (c) =>
      (categoryFilter === 'All' || c.category === categoryFilter) &&
      (statusFilter === 'All' || (c.status || 'Published') === statusFilter) &&
      (c.name.toLowerCase().includes(search.toLowerCase()) || (c.code || '').toLowerCase().includes(search.toLowerCase()))
  );

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (editing) {
      await fetch(`/api/admin/courses/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, assignedBatches: ['FS-2026-A'], assignedTrainers: ['Dr. Kavita Rao'], subjects: [] }),
      });
    }
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const togglePublish = async (c) => {
    const next = c.status === 'Published' ? 'Draft' : 'Published';
    await fetch(`/api/admin/courses/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  const addSubject = async (c) => {
    const subName = prompt('Enter new Subject name:');
    if (!subName?.trim()) return;
    const updatedSubjects = [...(c.subjects || []), { id: `SUB-${Date.now()}`, name: subName.trim(), topics: [] }];
    await fetch(`/api/admin/courses/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjects: updatedSubjects }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Courses &amp; Subjects</h2>
          <p className="text-xs text-slate-500">Hierarchical structure: Courses → Subjects → Topics → Subtopics</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm({ name: '', code: `CRS-${courses.length + 101}`, duration: '12 Weeks', description: '', status: 'Published', category: 'Technical' });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Add Course
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{courses.length}</div><div className="text-xs text-slate-500">Total Courses</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{totalSubjects}</div><div className="text-xs text-slate-500">Total Subjects</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{totalTopics}</div><div className="text-xs text-slate-500">Total Topics</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{publishedCount}</div><div className="text-xs text-slate-500">Published Courses</div></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Categories</option>
            <option value="Aptitude">Aptitude</option>
            <option value="Technical">Technical</option>
            <option value="Programming">Programming</option>
            <option value="Computer Skills">Computer Skills</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((c) => {
          const isOpen = expanded[c.id] ?? true;
          const topicCount = (c.subjects || []).reduce((a, s) => a + (s.topics?.length || 0), 0);
          return (
            <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button onClick={() => setExpanded({ ...expanded, [c.id]: !isOpen })} className="flex items-start gap-2.5 text-left">
                  {isOpen ? <ChevronDown className="w-4 h-4 mt-1" /> : <ChevronRight className="w-4 h-4 mt-1" />}
                  <FolderTree className="w-4 h-4 text-indigo-600 mt-1 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      {c.name} <span className="text-xs font-normal text-slate-400">({c.code})</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${c.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{c.status || 'Published'}</span>
                    </div>
                    {c.description && <p className="text-xs text-slate-500 mt-0.5">{c.description}</p>}
                    <div className="text-[11px] text-slate-400 mt-1">
                      {c.subjects?.length || 0} Subjects • {topicCount} Topics • Batches: {(c.assignedBatches || []).join(', ') || 'None'} • Trainers: {(c.assignedTrainers || []).join(', ') || 'Unassigned'}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5">
                  <button onClick={() => togglePublish(c)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    {c.status === 'Published' ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3 text-emerald-600" />}
                    {c.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button onClick={() => { setEditing(c); setForm(c); setModalOpen(true); }} className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">Edit</button>
                  <button onClick={() => addSubject(c)} className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200">+ Subject</button>
                  <button onClick={async () => { await fetch(`/api/admin/courses/${c.id}`, { method: 'DELETE' }); load(); }} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              {isOpen && (
                <div className="mt-4 pl-6 space-y-2 border-l-2 border-slate-100">
                  {(c.subjects || []).length === 0 ? (
                    <div className="text-xs text-slate-400">No subjects added yet.</div>
                  ) : (
                    c.subjects.map((sub) => (
                      <div key={sub.id} className="bg-slate-50 rounded-lg p-3">
                        <div className="text-xs font-semibold text-slate-800">{sub.name}</div>
                        <div className="mt-1.5 pl-3 space-y-1">
                          {(sub.topics || []).map((t) => (
                            <div key={t.id} className="text-xs text-slate-600">
                              <span className="font-medium text-slate-700">{t.name}:</span> {(t.subtopics || []).join(', ')}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveCourse} className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-bold text-slate-900">{editing ? 'Edit Course' : 'Add Course'}</h3><button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4" /></button></div>
            <input required placeholder="Course Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Course Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
              <input placeholder="Duration (e.g. 12 Weeks)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <textarea rows={2} placeholder="Course Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg">
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold">Save Course</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function generatePin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function AssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({
    title: '',
    course: 'Full Stack Development',
    subject: 'React & Frontend',
    topic: 'Hooks & State',
    batch: 'FS-2026-A',
    duration: 60,
    totalMarks: 100,
    passMarks: 40,
    negativeMarking: true,
    attempts: 1,
    scheduleStart: '2026-12-25T10:00',
    scheduleEnd: '2026-12-25T12:00',
    instantPin: generatePin(),
    requirePin: true,
  });

  const load = () => {
    setLoading(true);
    fetch('/api/admin/assessments').then((r) => r.json()).then(setAssessments).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        schedule: `${form.scheduleStart.replace('T', ' ')} → ${form.scheduleEnd.replace('T', ' ')}`,
        status: 'Draft',
        submissions: 0,
        passRate: 0,
        questionIds: [],
      }),
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, title: '', instantPin: generatePin() }));
    load();
  };

  return (
    <>
      <AdminTableShell
        title="Assessments"
        subtitle="Create, schedule, publish, and analyze tests across courses and batches."
        loading={loading}
        rows={assessments}
        kpis={[
          { label: 'Total Tests', value: assessments.length },
          { label: 'Published', value: assessments.filter((a) => a.status === 'Published').length },
          { label: 'Total Submissions', value: assessments.reduce((a, b) => a + (b.submissions || 0), 0) },
          { label: 'Avg Pass Rate', value: `${Math.round(assessments.reduce((a, b) => a + (b.passRate || 0), 0) / Math.max(1, assessments.length))}%` },
        ]}
        actions={
          <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Create Assessment
          </button>
        }
        columns={[
          { key: 'title', label: 'Assessment', sortable: true, render: (r) => <div className="font-semibold text-slate-900">{r.title}</div> },
          { key: 'course', label: 'Course / Batch', render: (r) => <div><div>{r.course}</div><div className="text-xs text-slate-400">{r.batch}</div></div> },
          { key: 'schedule', label: 'Schedule Window', render: (r) => <span className="text-xs text-slate-600">{r.schedule}</span> },
          { key: 'duration', label: 'Timer / Marks', render: (r) => `${r.duration}m • ${r.totalMarks} marks` },
          { key: 'instantPin', label: 'Instant PIN', render: (r) => r.instantPin ? <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">{r.instantPin}</span> : <span className="text-xs text-slate-400">—</span> },
          { key: 'status', label: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{r.status}</span> },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1">
                <button onClick={() => setViewing(r)} title="Analytics" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                {r.status !== 'Published' && (
                  <button onClick={async () => { await fetch(`/api/admin/assessments/${r.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Published' }) }); load(); }} title="Publish" className="p-1.5 rounded hover:bg-emerald-50 text-emerald-600"><Send className="w-3.5 h-3.5" /></button>
                )}
                <button onClick={() => setConfirmDelete(r)} title="Delete" className="p-1.5 rounded hover:bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ),
          },
        ]}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto">
            <div className="bg-slate-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="text-base font-bold">Create Assessment</h3>
                <p className="text-xs text-slate-400">Configure test details, timer, schedule window, and instant access PIN</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-6">
              {/* 1. Assessment Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">1</span>
                  <h4 className="text-sm font-bold text-slate-900">Assessment Details</h4>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assessment Title <span className="text-rose-500">*</span></label>
                  <input required placeholder="e.g. DSA & Problem Solving - Mock 5" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
                    <input placeholder="Course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Target Batch</label>
                    <input placeholder="Batch" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                </div>
              </div>

              {/* 2. Timer & Scoring */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">2</span>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5"><Clock className="w-4 h-4 text-indigo-600" /> Timer &amp; Scoring</h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Timer (Minutes)</label>
                    <input type="number" min="5" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Total Marks</label>
                    <input type="number" min="1" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Pass Marks</label>
                    <input type="number" min="1" value={form.passMarks} onChange={(e) => setForm({ ...form, passMarks: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Max Attempts</label>
                    <input type="number" min="1" value={form.attempts} onChange={(e) => setForm({ ...form, attempts: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.negativeMarking} onChange={(e) => setForm({ ...form, negativeMarking: e.target.checked })} className="rounded text-indigo-600" />
                  Enable Negative Marking
                </label>
              </div>

              {/* 3. Schedule Window & Instant PIN */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">3</span>
                  <h4 className="text-sm font-bold text-slate-900">Schedule Window &amp; Instant PIN</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Window Start</label>
                    <input type="datetime-local" value={form.scheduleStart} onChange={(e) => setForm({ ...form, scheduleStart: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Window End</label>
                    <input type="datetime-local" value={form.scheduleEnd} onChange={(e) => setForm({ ...form, scheduleEnd: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                </div>
                <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5"><KeyRound className="w-4 h-4 text-indigo-600" /> Instant Access PIN</div>
                    <div className="text-[11px] text-slate-500">Students can enter this 6-digit PIN to start the assessment immediately</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input value={form.instantPin} onChange={(e) => setForm({ ...form, instantPin: e.target.value })} className="w-28 px-3 py-1.5 text-sm font-mono font-bold text-center bg-white border border-indigo-200 rounded-lg text-indigo-700" />
                    <button type="button" onClick={() => setForm({ ...form, instantPin: generatePin() })} title="Regenerate PIN" className="p-2 rounded-lg bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" className="px-5 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold">Create Assessment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-2 text-sm">
            <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-slate-900">{viewing.title}</h3><button onClick={() => setViewing(null)}><X className="w-4 h-4" /></button></div>
            <div><span className="text-slate-500">Course / Batch:</span> {viewing.course} ({viewing.batch})</div>
            <div><span className="text-slate-500">Submissions:</span> {viewing.submissions}</div>
            <div><span className="text-slate-500">Pass Rate:</span> {viewing.passRate}%</div>
            <div><span className="text-slate-500">Negative Marking:</span> {viewing.negativeMarking ? 'Enabled' : 'Disabled'}</div>
          </div>
        </div>
      )}

      <ConfirmDialog open={!!confirmDelete} title="Delete Assessment" message={`Delete ${confirmDelete?.title}?`} onCancel={() => setConfirmDelete(null)} onConfirm={async () => { await fetch(`/api/admin/assessments/${confirmDelete.id}`, { method: 'DELETE' }); setConfirmDelete(null); load(); }} />
    </>
  );
}
