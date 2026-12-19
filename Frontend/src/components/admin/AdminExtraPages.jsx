import { useEffect, useState } from 'react';
import { Check, X, Download, CalendarPlus, Mail } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import AdminTableShell from './AdminTableShell';

function useAdminList(endpoint) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    fetch(endpoint).then((r) => r.json()).then(setItems).finally(() => setLoading(false));
  };
  useEffect(load, [endpoint]);
  return { items, loading, load };
}

export function TrainersPage() {
  const { items, loading, load } = useAdminList('/api/admin/trainers');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', qualification: 'M.Tech', specialization: 'Python & DSA' });

  const handleCreate = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/trainers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, courses: ['Python'], batches: ['PY-2026-A'], assignedStudents: 0, rating: 5.0, evaluationsDone: 0 }),
    });
    setModalOpen(false);
    setToast(`Trainer account created for ${form.email}`);
    setTimeout(() => setToast(''), 4000);
    setForm({ name: '', email: '', password: '', qualification: 'M.Tech', specialization: 'Python & DSA' });
    load();
  };

  return (
    <>
      {toast && <div className="mb-3 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}
      <AdminTableShell
        title="Trainers Management"
        subtitle="Create trainer accounts with login ID & password, and manage cohort assignments."
        loading={loading}
        rows={items}
        kpis={[
          { label: 'Total Trainers', value: items.length },
          { label: 'Assigned Students', value: items.reduce((a, b) => a + (b.assignedStudents || 0), 0) },
          { label: 'Evaluations Done', value: items.reduce((a, b) => a + (b.evaluationsDone || 0), 0) },
        ]}
        actions={
          <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
            + Create Trainer Account
          </button>
        }
        columns={[
          { key: 'name', label: 'Trainer', sortable: true, render: (r) => <div><div className="font-semibold text-slate-900">{r.name}</div><div className="text-xs text-slate-400">{r.email}</div></div> },
          { key: 'specialization', label: 'Specialization', sortable: true },
          { key: 'assignedStudents', label: 'Students', sortable: true },
          { key: 'rating', label: 'Rating', render: (r) => `${r.rating} / 5` },
        ]}
      />
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-bold text-slate-900">Create Trainer Account</h3><button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4" /></button></div>
            <input required placeholder="Trainer Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input required type="email" placeholder="Login ID (Email)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input required type="password" placeholder="Initial Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
              <input placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold">Create Account</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export function ResourcesPage() {
  const { items, loading } = useAdminList('/api/admin/resources');
  return (
    <AdminTableShell
      title="Learning Resources"
      subtitle="Manage PDFs, videos, documents, presentations, and coding materials."
      loading={loading}
      rows={items}
      columns={[
        { key: 'title', label: 'Resource', sortable: true, render: (r) => <span className="font-semibold text-slate-900">{r.title}</span> },
        { key: 'type', label: 'Type', sortable: true },
        { key: 'course', label: 'Course / Topic', render: (r) => `${r.course} • ${r.topic}` },
        { key: 'usageCount', label: 'Views / Downloads', sortable: true },
      ]}
    />
  );
}

export function InterviewsPage() {
  const { items, loading, load } = useAdminList('/api/admin/interviews');
  const [students, setStudents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({
    student: '',
    studentEmail: '',
    trainer: 'Dr. Kavita Rao',
    type: 'Technical',
    date: '2026-12-20',
    time: '11:00',
    meetingLink: 'https://meet.careerprep.edu/mock-interview',
    purpose: 'Technical & HR Mock Interview',
  });

  useEffect(() => {
    fetch('/api/admin/students')
      .then((r) => r.json())
      .then((list) => {
        setStudents(list);
        if (list.length > 0) {
          setForm((f) => ({ ...f, student: list[0].name, studentEmail: list[0].email }));
        }
      });
  }, []);

  const handleSchedule = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/interviews/schedule-and-send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setModalOpen(false);
    setToast(data.message || `Meeting invite sent to ${form.studentEmail}`);
    setTimeout(() => setToast(''), 4000);
    load();
  };

  return (
    <>
      {toast && (
        <div className="mb-3 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
          <Mail className="w-4 h-4" />
          {toast}
        </div>
      )}
      <AdminTableShell
        title="Mock Interviews"
        subtitle="Schedule technical, HR, and general interviews and send meeting invites to students."
        loading={loading}
        rows={items}
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Schedule &amp; Send Invite
          </button>
        }
        columns={[
          {
            key: 'student',
            label: 'Student',
            sortable: true,
            render: (r) => (
              <div>
                <div className="font-semibold text-slate-900">{r.student}</div>
                {r.studentEmail && <div className="text-xs text-slate-400">{r.studentEmail}</div>}
              </div>
            ),
          },
          { key: 'trainer', label: 'Trainer', sortable: true },
          { key: 'type', label: 'Type / Purpose', render: (r) => <div><div>{r.type}</div>{r.purpose && <div className="text-xs text-slate-400">{r.purpose}</div>}</div> },
          { key: 'date', label: 'Date & Time' },
          { key: 'meetingLink', label: 'Meeting Link', render: (r) => <a href={r.meetingLink} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline">Join Link</a> },
          { key: 'status', label: 'Status', render: (r) => <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">{r.status}</span> },
        ]}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSchedule} className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Schedule Mock Interview &amp; Send Email</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Select Student</label>
              <select
                value={form.student}
                onChange={(e) => {
                  const stu = students.find((s) => s.name === e.target.value);
                  setForm({ ...form, student: e.target.value, studentEmail: stu?.email || '' });
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.name}>{s.name} ({s.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Student Email ID</label>
              <input required type="email" value={form.studentEmail} onChange={(e) => setForm({ ...form, studentEmail: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Timing</label>
                <input required type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Meeting Link</label>
              <input required type="url" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Purpose</label>
              <input required placeholder="e.g. Technical DSA & HR Mock" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold">
                <Mail className="w-3.5 h-3.5" />
                Send to Student Email
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export function ResumesPage() {
  const { items, loading, load } = useAdminList('/api/admin/resumes');
  const updateStatus = async (id, status) => {
    await fetch(`/api/admin/resumes/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    load();
  };
  return (
    <AdminTableShell
      title="Resume Management"
      subtitle="Review submitted resumes, ATS scores, and approve or request changes."
      loading={loading}
      rows={items}
      columns={[
        { key: 'student', label: 'Student', sortable: true, render: (r) => <span className="font-semibold text-slate-900">{r.student}</span> },
        { key: 'course', label: 'Course' },
        { key: 'atsScore', label: 'ATS Score', sortable: true, render: (r) => <span className="font-bold text-indigo-600">{r.atsScore}%</span> },
        { key: 'status', label: 'Status', render: (r) => <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">{r.status}</span> },
        {
          key: 'actions',
          label: 'Review',
          render: (r) => (
            <div className="flex gap-1">
              <button onClick={() => updateStatus(r.id, 'Approved')} className="p-1.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100" title="Approve"><Check className="w-3.5 h-3.5" /></button>
              <button onClick={() => updateStatus(r.id, 'Rejected')} className="p-1.5 rounded bg-rose-50 text-rose-700 hover:bg-rose-100" title="Reject"><X className="w-3.5 h-3.5" /></button>
            </div>
          ),
        },
      ]}
    />
  );
}

export function JobsPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">Job Opportunities</h2>
      <p className="text-sm text-slate-500 mt-1">Job Opportunities content removed.</p>
    </div>
  );
}

export function ApplicationsPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">Applications</h2>
      <p className="text-sm text-slate-500 mt-1">Applications content removed.</p>
    </div>
  );
}

export function ReportsPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">Reports &amp; Analytics</h2>
      <p className="text-sm text-slate-500 mt-1">Reports &amp; Analytics content removed.</p>
    </div>
  );
}

export function AnnouncementsPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">Announcements</h2>
      <p className="text-sm text-slate-500 mt-1">Announcements content removed.</p>
    </div>
  );
}

export function NotificationsPage() {
  const { items, loading } = useAdminList('/api/admin/notifications');
  return <AdminTableShell title="Notifications" subtitle="System alerts and activity notifications." loading={loading} rows={items} columns={[{ key: 'title', label: 'Notification', render: (r) => <span className="font-semibold text-slate-900">{r.title}</span> }, { key: 'target', label: 'Target' }, { key: 'time', label: 'Time' }]} />;
}

export function RolesPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">User Roles &amp; Permissions</h2>
      <p className="text-sm text-slate-500 mt-1">User Roles &amp; Permissions content removed.</p>
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">Settings</h2>
      <p className="text-sm text-slate-500 mt-1">Settings content removed.</p>
    </div>
  );
}

export function AuditLogsPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-bold text-slate-900">Audit Logs</h2>
      <p className="text-sm text-slate-500 mt-1">Audit Logs content removed.</p>
    </div>
  );
}
