import { useState } from 'react';
import { Eye, Search } from 'lucide-react';

export default function MyStudentsPage({ students, selectedBatch, onViewStudent }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = students.filter(
    (s) =>
      (selectedBatch === 'All' || s.batch === selectedBatch) &&
      (statusFilter === 'All' || s.status === statusFilter) &&
      (s.name.toLowerCase().includes(search.toLowerCase()) || s.course.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">My Students</h2>
          <p className="text-xs text-slate-500">Assigned students, attendance, course progress, and performance status.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
            <option value="All">All Status</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Average">Average</option>
            <option value="At Risk">At Risk</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Batch / Course</th>
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3">Avg Score</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                <td className="px-4 py-3"><div>{s.batch}</div><div className="text-xs text-slate-400">{s.course}</div></td>
                <td className="px-4 py-3">{s.attendance}%</td>
                <td className="px-4 py-3">{s.progress}%</td>
                <td className="px-4 py-3 font-semibold">{s.averageScore}%</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.status === 'At Risk' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{s.status}</span></td>
                <td className="px-4 py-3">
                  <button onClick={() => onViewStudent(s)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold">
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
