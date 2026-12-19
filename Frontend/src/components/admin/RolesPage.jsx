import { useState } from 'react';
import { Plus, Shield, Search, KeyRound, Power, X } from 'lucide-react';
import { ConfirmDialog } from './AdminTableShell';

const MODULES = [
  'Job Opportunities',
  'Applications',
  'Announcements',
  'Attendance & Credits',
  'Reports & Analytics',
  'User Management',
];

const INITIAL_ROLES = {
  MD: Object.fromEntries(MODULES.map((m) => [m, { view: true, create: true, edit: true, delete: true }])),
  Admin: Object.fromEntries(MODULES.map((m) => [m, { view: true, create: true, edit: true, delete: m !== 'User Management' }])),
  Trainer: {
    'Job Opportunities': { view: true, create: false, edit: false, delete: false },
    Applications: { view: true, create: false, edit: false, delete: false },
    Announcements: { view: true, create: true, edit: false, delete: false },
    'Attendance & Credits': { view: true, create: true, edit: true, delete: false },
    'Reports & Analytics': { view: true, create: false, edit: false, delete: false },
    'User Management': { view: false, create: false, edit: false, delete: false },
  },
  Student: {
    'Job Opportunities': { view: true, create: false, edit: false, delete: false },
    Applications: { view: true, create: true, edit: false, delete: false },
    Announcements: { view: true, create: false, edit: false, delete: false },
    'Attendance & Credits': { view: true, create: false, edit: false, delete: false },
    'Reports & Analytics': { view: false, create: false, edit: false, delete: false },
    'User Management': { view: false, create: false, edit: false, delete: false },
  },
};

const INITIAL_USERS = [
  { id: 'U-1', name: 'Vikram Singh', email: 'md@careerprep.edu', role: 'MD', batch: 'All', lastActive: '5m ago', status: 'Active' },
  { id: 'U-2', name: 'Admin User', email: 'admin@careerprep.edu', role: 'Admin', batch: 'All', lastActive: 'Just now', status: 'Active' },
  { id: 'U-3', name: 'Dr. Kavita Rao', email: 'trainer@careerprep.edu', role: 'Trainer', batch: 'PY-2026-A', lastActive: '20m ago', status: 'Active' },
  { id: 'U-4', name: 'Aarav Sharma', email: 'student@careerprep.edu', role: 'Student', batch: 'FS-2026-A', lastActive: '1h ago', status: 'Active' },
  { id: 'U-5', name: 'Meera Deshmukh', email: 'meera@careerprep.edu', role: 'Student', batch: 'DA-2026-B', lastActive: '3d ago', status: 'Suspended' },
];

const ROLE_PILLS = {
  MD: 'bg-purple-50 text-purple-700',
  Admin: 'bg-indigo-50 text-indigo-700',
  Trainer: 'bg-emerald-50 text-emerald-700',
  Student: 'bg-sky-50 text-sky-700',
};

export default function RolesPage() {
  const [tab, setTab] = useState('users'); // 'users' | 'roles'
  const [users, setUsers] = useState(INITIAL_USERS);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [selectedRole, setSelectedRole] = useState('Trainer');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Trainer', batch: 'FS-2026-A' });
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const togglePerm = (mod, action) => {
    setRoles((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        [mod]: {
          ...prev[selectedRole][mod],
          [action]: !prev[selectedRole][mod][action],
        },
      },
    }));
    notify(`Updated ${selectedRole} permission for ${mod} (${action})`);
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    if (statusFilter !== 'All' && u.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button onClick={() => setTab('users')} className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${tab === 'users' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
            Users Directory
          </button>
          <button onClick={() => setTab('roles')} className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${tab === 'roles' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
            Roles &amp; Permissions
          </button>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAddUserOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Add User
          </button>
          <button onClick={() => notify('Custom role creation ready')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700">
            <Shield className="w-3.5 h-3.5" /> Create Role
          </button>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{users.length}</div><div className="text-xs text-slate-500">Total Users ({users.filter((u) => u.status === 'Active').length} active)</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">{users.filter((u) => ['MD', 'Admin'].includes(u.role)).length}</div><div className="text-xs text-slate-500">Admins / Staff</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{users.filter((u) => u.role === 'Trainer').length}</div><div className="text-xs text-slate-500">Trainers</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-sky-600">{users.filter((u) => u.role === 'Student').length}</div><div className="text-xs text-slate-500">Students</div></div>
      </div>

      {tab === 'users' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex gap-2">
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
                <option value="All">All Roles</option><option>MD</option><option>Admin</option><option>Trainer</option><option>Student</option>
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
                <option value="All">All Status</option><option>Active</option><option>Suspended</option><option>Invited</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Track / Batch</th><th className="px-4 py-3">Last Active</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div><div className="font-semibold text-slate-900">{u.name}</div><div className="text-xs text-slate-400">{u.email}</div></div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ROLE_PILLS[u.role] || 'bg-slate-100'}`}>{u.role}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-600">{u.batch}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{u.lastActive}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.status}
                        onChange={(e) => {
                          setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, status: e.target.value } : x)));
                          notify(`Updated ${u.name} status to ${e.target.value}`);
                        }}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border-0 cursor-pointer ${u.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                      >
                        <option>Active</option><option>Suspended</option><option>Invited</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 flex items-center gap-1">
                      <button onClick={() => notify(`Password reset link sent to ${u.email}`)} title="Reset Password" className="p-1.5 rounded hover:bg-slate-100 text-sky-600"><KeyRound className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setConfirmDeactivate(u)} title="Deactivate" className="p-1.5 rounded hover:bg-rose-50 text-rose-600"><Power className="w-3.5 h-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Left Role Cards */}
          <div className="space-y-2">
            {Object.keys(roles).map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRole(r)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  selectedRole === r ? 'bg-indigo-50 border-indigo-500' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-slate-900 text-sm">{r}</div>
                <div className="text-xs text-slate-500 mt-0.5">{users.filter((u) => u.role === r).length} assigned users</div>
              </button>
            ))}
          </div>

          {/* Right Permission Matrix */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Permission Matrix — {selectedRole}</h3>
              <span className="text-xs text-slate-400">Changes apply immediately</span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-5 py-3">Module</th><th className="px-4 py-3 text-center">View</th><th className="px-4 py-3 text-center">Create</th><th className="px-4 py-3 text-center">Edit</th><th className="px-4 py-3 text-center">Delete</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MODULES.map((mod) => (
                  <tr key={mod}>
                    <td className="px-5 py-3 font-medium text-slate-900">{mod}</td>
                    {['view', 'create', 'edit', 'delete'].map((act) => (
                      <td key={act} className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={!!roles[selectedRole]?.[mod]?.[act]}
                          onChange={() => togglePerm(mod, act)}
                          className="w-4 h-4 rounded text-indigo-600 cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {addUserOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setUsers((prev) => [{ id: `U-${Date.now().toString().slice(-3)}`, ...newUser, lastActive: 'Just now', status: 'Invited' }, ...prev]);
              setAddUserOpen(false);
              notify(`Invited ${newUser.name} (${newUser.role})`);
            }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-3"
          >
            <div className="flex justify-between items-center"><h3 className="font-bold text-slate-900">Add User</h3><button type="button" onClick={() => setAddUserOpen(false)}><X className="w-4 h-4" /></button></div>
            <input required placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="px-3 py-2 text-sm border rounded-lg bg-white"><option>MD</option><option>Admin</option><option>Trainer</option><option>Student</option></select>
              <input placeholder="Batch" value={newUser.batch} onChange={(e) => setNewUser({ ...newUser, batch: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAddUserOpen(false)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold">Add User</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDeactivate}
        title="Deactivate User"
        message={`Suspend access for ${confirmDeactivate?.name}?`}
        onCancel={() => setConfirmDeactivate(null)}
        onConfirm={() => {
          setUsers((prev) => prev.map((u) => (u.id === confirmDeactivate.id ? { ...u, status: 'Suspended' } : u)));
          notify(`Deactivated ${confirmDeactivate.name}`);
          setConfirmDeactivate(null);
        }}
      />
    </div>
  );
}
