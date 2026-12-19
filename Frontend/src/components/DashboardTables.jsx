function StatusBadge({ status }) {
  const styles = {
    Active: 'bg-emerald-50 text-emerald-700',
    Placed: 'bg-indigo-50 text-indigo-700',
    Pending: 'bg-amber-50 text-amber-700',
    Open: 'bg-sky-50 text-sky-700',
    Interviewing: 'bg-violet-50 text-violet-700',
    Closed: 'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
      {status}
    </span>
  );
}

function TableCard({ title, headers, rows }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              {headers.map((h) => (
                <th key={h} className="px-5 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-5 py-3 text-slate-700 whitespace-nowrap">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DashboardTables({ data }) {
  const recentRegs = (data?.recentRegistrations || []).map((r) => [
    <span className="font-medium text-slate-900">{r.name}</span>,
    r.course,
    r.date,
    <StatusBadge status={r.status} />,
  ]);

  const topStudents = (data?.topPerformingStudents || []).map((s) => [
    <span className="font-medium text-slate-900">{s.student}</span>,
    s.course,
    <span className="font-semibold text-emerald-600">{s.averageScore}%</span>,
  ]);

  const upcomingAssessments = (data?.upcomingAssessments || []).map((a) => [
    <span className="font-medium text-slate-900">{a.assessment}</span>,
    a.date,
    `${a.assignedStudents} students`,
  ]);

  const recentActivities = (data?.recentActivities || []).map((act) => [
    <span className="font-medium text-slate-900">{act.user}</span>,
    act.action,
    <span className="text-xs text-slate-500">{act.timestamp}</span>,
  ]);

  const placementUpdates = (data?.placementUpdates || []).map((p) => [
    <span className="font-medium text-slate-900">{p.company}</span>,
    p.role,
    p.applications,
    <StatusBadge status={p.status} />,
  ]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      <TableCard
        title="Recent registrations"
        headers={['Student name', 'Course', 'Date', 'Status']}
        rows={recentRegs}
      />
      <TableCard
        title="Top-performing students"
        headers={['Student', 'Course', 'Average score']}
        rows={topStudents}
      />
      <TableCard
        title="Upcoming assessments"
        headers={['Assessment', 'Date', 'Assigned students']}
        rows={upcomingAssessments}
      />
      <TableCard
        title="Recent activities"
        headers={['User', 'Action', 'Timestamp']}
        rows={recentActivities}
      />
      <div className="xl:col-span-2">
        <TableCard
          title="Placement updates"
          headers={['Company', 'Role', 'Applications', 'Status']}
          rows={placementUpdates}
        />
      </div>
    </div>
  );
}
