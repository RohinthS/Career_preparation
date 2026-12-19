import { useEffect, useState } from 'react';
import { Plus, Upload, Eye, EyeOff, Edit2, Trash2, KeyRound, Power, X, Copy } from 'lucide-react';
import AdminTableShell, { ConfirmDialog } from './AdminTableShell';
import AddStudentModal from './AddStudentModal';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [credStudent, setCredStudent] = useState(null);
  const [showPwd, setShowPwd] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', course: 'Full Stack', batch: 'FS-2026-A', attendance: 85, avgScore: 75, prepProgress: 70, placementStatus: 'Active' });

  const load = () => {
    setLoading(true);
    fetch('/api/admin/students')
      .then((r) => r.json())
      .then(setStudents)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) {
      await fetch(`/api/admin/students/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      notify('Student updated');
    } else {
      await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, active: true, registeredAt: new Date().toISOString().slice(0, 10) }),
      });
      notify('Student added');
    }
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const toggleActive = async (stu) => {
    await fetch(`/api/admin/students/${stu.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !stu.active, placementStatus: !stu.active ? 'Active' : 'Inactive' }),
    });
    notify(`${stu.name} ${!stu.active ? 'activated' : 'deactivated'}`);
    load();
  };

  const handleBulkImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await fetch('/api/admin/students/bulk-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        students: [
          { name: `Imported (${file.name.slice(0, 8)}) 1`, course: 'Python', batch: 'PY-2026-A' },
          { name: `Imported (${file.name.slice(0, 8)}) 2`, course: 'Full Stack', batch: 'FS-2026-B' },
        ],
      }),
    });
    notify(`Bulk imported students from ${file.name}`);
    load();
  };

  const filtered = students.filter(
    (s) =>
      (courseFilter === 'All' || s.course === courseFilter) &&
      (statusFilter === 'All' || s.placementStatus === statusFilter)
  );

  return (
    <>
      {toast && <div className="mb-3 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}
      <AdminTableShell
        title="Students Management"
        subtitle="Manage student registration, profiles, course/batch assignments, attendance, and placement status."
        loading={loading}
        rows={filtered}
        kpis={[
          { label: 'Total Students', value: students.length },
          { label: 'Active', value: students.filter((s) => s.active).length },
          { label: 'Placed', value: students.filter((s) => s.placementStatus === 'Placed').length },
          { label: 'Avg Attendance', value: `${Math.round(students.reduce((a, b) => a + (b.attendance || 0), 0) / Math.max(1, students.length))}%` },
        ]}
        actions={
          <>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Bulk Import Excel
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleBulkImport} className="hidden" />
            </label>
            <button
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Student
            </button>
          </>
        }
        filters={
          <>
            <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Courses</option>
              <option value="Full Stack">Full Stack</option>
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="Data Analytics">Data Analytics</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Placed">Placed</option>
              <option value="Pending">Pending</option>
              <option value="Inactive">Inactive</option>
            </select>
          </>
        }
        columns={[
          {
            key: 'name',
            label: 'Student',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {r.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">{r.name}</div>
                  <div className="text-xs text-slate-400">{r.email}</div>
                </div>
              </div>
            ),
          },
          {
            key: 'course',
            label: 'Course / Batch',
            sortable: true,
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                <span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-medium text-slate-700">{r.course}</span>
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-xs font-medium text-indigo-700">{r.batch}</span>
              </div>
            ),
          },
          {
            key: 'attendance',
            label: 'Attendance',
            sortable: true,
            render: (r) => (
              <div className="w-20">
                <div className="text-xs font-semibold text-slate-700 mb-0.5">{r.attendance}%</div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${r.attendance}%` }} /></div>
              </div>
            ),
          },
          {
            key: 'avgScore',
            label: 'Avg Score',
            sortable: true,
            render: (r) => (
              <div className="w-20">
                <div className="text-xs font-semibold text-indigo-600 mb-0.5">{r.avgScore}%</div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-600" style={{ width: `${r.avgScore}%` }} /></div>
              </div>
            ),
          },
          {
            key: 'prepProgress',
            label: 'Prep',
            sortable: true,
            render: (r) => (
              <div className="w-20">
                <div className="text-xs font-semibold text-sky-600 mb-0.5">{r.prepProgress}%</div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-sky-500" style={{ width: `${r.prepProgress}%` }} /></div>
              </div>
            ),
          },
          {
            key: 'placementStatus',
            label: 'Status',
            render: (r) => (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                r.placementStatus === 'Placed'
                  ? 'bg-indigo-50 text-indigo-700'
                  : r.placementStatus === 'Pending'
                    ? 'bg-amber-50 text-amber-700'
                    : r.active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
              }`}>
                {r.placementStatus}
              </span>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1">
                <button onClick={() => setViewing(r)} title="View Student Details" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                <button onClick={() => { setEditing(r); setForm(r); setModalOpen(true); }} title="Edit Student" className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => { setCredStudent(r); setShowPwd(false); }} title="Password / Credentials" className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-600"><KeyRound className="w-3.5 h-3.5" /></button>
                <button onClick={() => { if (window.confirm(`${r.active ? 'Deactivate' : 'Activate'} ${r.name}?`)) toggleActive(r); }} title={r.active ? 'Deactivate' : 'Activate'} className={`p-1.5 rounded-lg ${r.active ? 'hover:bg-amber-50 text-amber-600' : 'hover:bg-emerald-50 text-emerald-600'}`}><Power className="w-3.5 h-3.5" /></button>
                <button onClick={() => setConfirmDelete(r)} title="Delete Student" className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ),
          },
        ]}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-3">
            <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">{editing ? 'Edit Student' : 'Add Student'}</h3><button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4" /></button></div>
            <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            <input required type="email" placeholder="Login ID (Email)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            <input type="password" placeholder="Password (default: student123)" value={form.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              <input placeholder="Batch" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Sticky Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {viewing.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{viewing.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${viewing.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {viewing.active ? 'Active' : 'Deactivated'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700">
                      {viewing.placementStatus}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{viewing.email}</div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700">
                    {viewing.course} • {viewing.batch}
                  </span>
                </div>
              </div>
              <button onClick={() => setViewing(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* 3-Card KPI Strip */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Attendance', val: viewing.attendance, color: 'bg-emerald-500' },
                  { label: 'Average Score', val: viewing.avgScore, color: 'bg-indigo-600' },
                  { label: 'Prep Progress', val: viewing.prepProgress, color: 'bg-sky-500' },
                ].map((k) => (
                  <div key={k.label} className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
                    <div className="text-xl font-bold text-slate-900">{k.val}%</div>
                    <div className="text-[11px] text-slate-500 mb-2">{k.label}</div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full ${k.color}`} style={{ width: `${k.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Two-Column Info Blocks */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-slate-200"><div className="text-slate-400">Placement Status</div><div className="font-semibold text-slate-900 mt-0.5">{viewing.placementStatus}</div></div>
                <div className="p-3 rounded-xl border border-slate-200"><div className="text-slate-400">Credit Points</div><div className="font-semibold text-slate-900 mt-0.5">210 pts</div></div>
                <div className="p-3 rounded-xl border border-slate-200"><div className="text-slate-400">Resume Status</div><div className="font-semibold text-emerald-700 mt-0.5">Approved (88/100)</div></div>
                <div className="p-3 rounded-xl border border-slate-200"><div className="text-slate-400">Mock Interviews</div><div className="font-semibold text-slate-900 mt-0.5">2 Completed</div></div>
                <div className="p-3 rounded-xl border border-slate-200 col-span-2"><div className="text-slate-400">Last Active</div><div className="font-semibold text-slate-900 mt-0.5">{viewing.registeredAt || 'Today'}</div></div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 sticky bottom-0">
              <button onClick={() => setViewing(null)} className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700">
                Close
              </button>
              <button
                onClick={async () => {
                  if (window.confirm(`${viewing.active ? 'Deactivate' : 'Activate'} ${viewing.name}'s account?`)) {
                    await toggleActive(viewing);
                    setViewing(null);
                  }
                }}
                className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                  viewing.active
                    ? 'border border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {viewing.active ? 'Deactivate Student' : 'Activate Student'}
              </button>
            </div>
          </div>
        </div>
      )}

      {credStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-sm">Login Credentials — {credStudent.name}</h3>
              <button onClick={() => setCredStudent(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <div className="text-slate-500 mb-1">Login Email</div>
                <div className="px-3 py-2 bg-slate-50 border rounded-lg font-mono text-slate-800">{credStudent.email}</div>
              </div>
              <div>
                <div className="text-slate-500 mb-1">Password</div>
                <div className="flex gap-1.5">
                  <input
                    readOnly
                    type={showPwd ? 'text' : 'password'}
                    value={credStudent.password || 'student123'}
                    className="flex-1 px-3 py-2 bg-slate-50 border rounded-lg font-mono text-slate-800"
                  />
                  <button onClick={() => setShowPwd(!showPwd)} className="px-2.5 border rounded-lg text-slate-600 hover:bg-slate-50">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => { navigator.clipboard?.writeText(credStudent.password || 'student123'); notify('Password copied'); }} className="px-2.5 border rounded-lg text-slate-600 hover:bg-slate-50">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setCredStudent(null)} className="px-3 py-1.5 text-xs border rounded-lg">Close</button>
              <button onClick={() => { notify(`Password reset sent to ${credStudent.email}`); setCredStudent(null); }} className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold">Reset / Send Password</button>
            </div>
          </div>
        </div>
      )}

      <AddStudentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        existingStudents={students}
        onCreated={(msg) => {
          notify(msg);
          load();
        }}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Student"
        message={`Are you sure you want to delete ${confirmDelete?.name}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          await fetch(`/api/admin/students/${confirmDelete.id}`, { method: 'DELETE' });
          setConfirmDelete(null);
          notify('Student deleted');
          load();
        }}
      />
    </>
  );
}
