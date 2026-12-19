import { useEffect, useState } from 'react';
import { Download, Search, Eye, X, RefreshCw, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

const SAMPLE_LOGS = [
  { id: 'LOG-1001', timestamp: '2026-12-19 10:12:04', actor: 'Admin User', role: 'Admin', action: 'Created', module: 'Student Management', target: 'Student: Aarav Sharma', description: 'Registered new student and assigned FS-2026-A', status: 'Success', severity: 'Low', before: '—', after: 'Status: Active, Batch: FS-2026-A' },
  { id: 'LOG-1002', timestamp: '2026-12-19 09:45:19', actor: 'Dr. Kavita Rao', role: 'Trainer', action: 'Updated', module: 'Examination Management', target: 'Module 2: PY-2026-A', description: 'Marked module completed and unlocked assessment', status: 'Success', severity: 'Medium', before: 'Completed: false', after: 'Completed: true (Assessment Unlocked)' },
  { id: 'LOG-1003', timestamp: '2026-12-19 09:10:00', actor: 'Vikram Singh', role: 'MD', action: 'Permission Changed', module: 'User Management', target: 'Role: Trainer', description: 'Enabled announcement creation permission', status: 'Warning', severity: 'High', before: 'Create Announcement: false', after: 'Create Announcement: true' },
  { id: 'LOG-1004', timestamp: '2026-12-19 08:30:11', actor: 'Unknown User', role: 'Student', action: 'Login', module: 'Authentication & Security', target: 'Student Portal', description: 'Multiple failed login attempts detected', status: 'Failed', severity: 'Critical', before: 'Failed Attempts: 2', after: 'Failed Attempts: 5 (Locked)' },
  { id: 'LOG-1005', timestamp: '2026-12-18 17:15:40', actor: 'Admin User', role: 'Admin', action: 'Exported', module: 'Data Export', target: 'Placement Report CSV', description: 'Exported Q4 placement analytics report', status: 'Success', severity: 'Low', before: '—', after: 'Exported 500 records' },
];

const STATUS_BADGES = {
  Success: 'bg-emerald-50 text-emerald-700',
  Failed: 'bg-rose-50 text-rose-700',
  Warning: 'bg-amber-50 text-amber-700',
};

const SEVERITY_BADGES = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-sky-50 text-sky-700',
  High: 'bg-amber-50 text-amber-700',
  Critical: 'bg-rose-100 text-rose-700 font-bold',
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState(SAMPLE_LOGS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [diffLog, setDiffLog] = useState(null);

  const load = () => {
    fetch('/api/admin/audit-logs')
      .then((r) => r.json())
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((l) => ({
            id: l.id,
            timestamp: l.timestamp,
            actor: l.user,
            role: 'Admin',
            action: 'Updated',
            module: l.module || 'System Settings',
            target: l.action,
            description: l.action,
            status: 'Success',
            severity: 'Low',
            before: 'Previous state',
            after: l.action,
          }));
          setLogs([...mapped, ...SAMPLE_LOGS]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const clearFilters = () => {
    setSearch('');
    setRoleFilter('All');
    setModuleFilter('All');
    setActionFilter('All');
    setStatusFilter('All');
    setSeverityFilter('All');
    setPage(1);
  };

  const filtered = logs.filter((l) => {
    if (roleFilter !== 'All' && l.role !== roleFilter) return false;
    if (moduleFilter !== 'All' && l.module !== moduleFilter) return false;
    if (actionFilter !== 'All' && l.action !== actionFilter) return false;
    if (statusFilter !== 'All' && l.status !== statusFilter) return false;
    if (severityFilter !== 'All' && l.severity !== severityFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return l.id.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q) || l.description.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const exportCsv = () => {
    const csv = ['Log ID,User Name,Role,Action Type,Module,Description,Date & Time,Status,Severity', ...filtered.map((l) => `"${l.id}","${l.actor}","${l.role}","${l.action}","${l.module}","${l.description}","${l.timestamp}","${l.status}","${l.severity}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit_logs_export.csv';
    a.click();
  };

  return (
    <div className="space-y-5">
      {/* 5 Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{logs.length}</div><div className="text-xs text-slate-500">Total Activities</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">{logs.filter((l) => l.timestamp?.startsWith('2026-12-19')).length}</div><div className="text-xs text-slate-500">Today&apos;s Activities</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-sky-600">{logs.filter((l) => l.action === 'Login').length}</div><div className="text-xs text-slate-500">Login Activities</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-rose-600">{logs.filter((l) => l.status === 'Failed').length}</div><div className="text-xs text-slate-500">Failed Actions</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{logs.filter((l) => ['High', 'Critical'].includes(l.severity)).length}</div><div className="text-xs text-slate-500">Security Alerts</div></div>
      </div>

      {/* Multi-Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search username or Log ID..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={clearFilters} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><RotateCcw className="w-3.5 h-3.5" /> Clear Filters</button>
            <button onClick={load} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><RefreshCw className="w-3.5 h-3.5" /> Refresh</button>
            <button onClick={exportCsv} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download className="w-3.5 h-3.5" /> Export Excel</button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"><Download className="w-3.5 h-3.5" /> Export PDF</button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Roles</option><option>MD</option><option>Admin</option><option>Trainer</option><option>Student</option>
          </select>
          <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Modules</option>
            <option>Authentication &amp; Security</option><option>User Management</option><option>Student Management</option><option>Trainer Management</option><option>Course Management</option><option>Examination Management</option><option>Attendance</option><option>Credits</option><option>Results</option><option>Certificate Generation</option><option>System Settings</option><option>Data Export</option>
          </select>
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Actions</option><option>Created</option><option>Updated</option><option>Deleted</option><option>Login</option><option>Permission Changed</option><option>Exported</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Status</option><option>Success</option><option>Failed</option><option>Warning</option>
          </select>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Severity</option><option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
          </select>
        </div>
      </div>

      {/* Paginated Activity Logs Table (No IP Address) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Log ID</th>
                <th className="px-4 py-3">User Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action Type</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{l.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{l.actor}</td>
                  <td className="px-4 py-3 text-xs">{l.role}</td>
                  <td className="px-4 py-3 text-xs font-medium">{l.action}</td>
                  <td className="px-4 py-3 text-xs">{l.module}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{l.description}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">{l.timestamp}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGES[l.status] || 'bg-slate-100'}`}>{l.status}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${SEVERITY_BADGES[l.severity] || 'bg-slate-100'}`}>{l.severity}</span></td>
                  <td className="px-4 py-3">
                    <button onClick={() => setDiffLog(l)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-xs font-semibold text-slate-700 hover:text-indigo-700">
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>Total: {filtered.length} records</span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="border rounded px-2 py-1 bg-white">
              <option value={5}>5 / page</option><option value={10}>10 / page</option><option value={25}>25 / page</option>
            </select>
          </div>
          <div className="flex items-center gap-1">
            <button disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)} className="p-1 rounded border disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <span className="px-2">Page {safePage} / {totalPages}</span>
            <button disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)} className="p-1 rounded border disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Right-Side Activity Details Drawer (No IP Address) */}
      {diffLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div><h3 className="font-bold text-slate-900">Activity Details — {diffLog.id}</h3><p className="text-xs text-slate-500">{diffLog.timestamp}</p></div>
              <button onClick={() => setDiffLog(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="text-xs space-y-2.5">
              <div><strong>User Name:</strong> {diffLog.actor} ({diffLog.role})</div>
              <div><strong>Action Performed:</strong> {diffLog.action}</div>
              <div><strong>Module &amp; Record:</strong> {diffLog.module} — {diffLog.target}</div>
              <div><strong>Status &amp; Severity:</strong> {diffLog.status} • {diffLog.severity}</div>
              <div><strong>Reason / Description:</strong> {diffLog.description}</div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800"><strong>Previous Value:</strong><br />{diffLog.before}</div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800"><strong>Updated Value:</strong><br />{diffLog.after}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
