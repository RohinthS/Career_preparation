import { useEffect, useState } from 'react';
import { Plus, Eye, Power, Trash2, X } from 'lucide-react';
import AdminTableShell, { ConfirmDialog } from './AdminTableShell';
import CreateTrainerModal from './CreateTrainerModal';

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const load = () => {
    setLoading(true);
    fetch('/api/admin/trainers')
      .then((r) => r.json())
      .then(setTrainers)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const toggleStatus = async (t) => {
    const nextStatus = t.status === 'Inactive' ? 'Active' : 'Inactive';
    await fetch(`/api/admin/trainers/${t.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    notify(`${t.name} marked as ${nextStatus}`);
    load();
  };

  const filtered = trainers.filter(
    (t) =>
      (courseFilter === 'All' || (t.courses || []).includes(courseFilter)) &&
      (statusFilter === 'All' || (t.status || 'Active') === statusFilter)
  );

  return (
    <>
      {toast && <div className="mb-3 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}
      <AdminTableShell
        title="Trainers Management"
        subtitle="Manage trainer profiles, qualifications, specializations, course/batch assignments, and evaluations."
        loading={loading}
        rows={filtered}
        kpis={[
          { label: 'Total Trainers', value: trainers.length },
          { label: 'Assigned Students', value: trainers.reduce((a, b) => a + (b.assignedStudents || 0), 0) },
          { label: 'Evaluations Done', value: trainers.reduce((a, b) => a + (b.evaluationsDone || 0), 0) },
        ]}
        actions={
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Trainer Account
          </button>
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
              <option value="Inactive">Inactive</option>
            </select>
          </>
        }
        columns={[
          {
            key: 'name',
            label: 'Trainer',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {r.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <button onClick={() => setViewing(r)} className="font-semibold text-slate-900 hover:text-indigo-600 text-left">
                    {r.name}
                  </button>
                  <div className="text-xs text-slate-400">{r.email}</div>
                </div>
              </div>
            ),
          },
          { key: 'qualification', label: 'Qualification / Spec.', render: (r) => <div><div>{r.qualification}</div><div className="text-xs text-slate-400">{r.specialization}</div></div> },
          { key: 'courses', label: 'Courses / Batches', render: (r) => <div><div className="text-xs font-medium">{(r.courses || []).join(', ')}</div><div className="text-xs text-slate-400">{(r.batches || []).join(', ')}</div></div> },
          { key: 'assignedStudents', label: 'Students', sortable: true },
          { key: 'evaluationsDone', label: 'Evaluations', sortable: true },
          { key: 'rating', label: 'Rating', render: (r) => <span className="font-semibold text-amber-600">{r.rating} / 5</span> },
          {
            key: 'status',
            label: 'Status',
            render: (r) => (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${(r.status || 'Active') === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {r.status || 'Active'}
              </span>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1">
                <button onClick={() => setViewing(r)} title="View Profile" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                <button onClick={() => toggleStatus(r)} title="Activate/Deactivate" className="p-1.5 rounded hover:bg-slate-100 text-amber-600"><Power className="w-3.5 h-3.5" /></button>
                <button onClick={() => setConfirmDelete(r)} title="Delete" className="p-1.5 rounded hover:bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ),
          },
        ]}
      />

      {viewing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-3 text-sm">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{viewing.name}</h3>
                <p className="text-xs text-slate-500">{viewing.qualification} • {viewing.specialization}</p>
              </div>
              <button onClick={() => setViewing(null)}><X className="w-4 h-4" /></button>
            </div>
            <div><span className="text-slate-500">Email:</span> {viewing.email}</div>
            <div><span className="text-slate-500">Assigned Courses:</span> {(viewing.courses || []).join(', ')}</div>
            <div><span className="text-slate-500">Assigned Batches:</span> {(viewing.batches || []).join(', ')}</div>
            <div><span className="text-slate-500">Assigned Students:</span> {viewing.assignedStudents}</div>
            <div><span className="text-slate-500">Evaluations Completed:</span> {viewing.evaluationsDone}</div>
            <div><span className="text-slate-500">Rating:</span> {viewing.rating} / 5</div>
          </div>
        </div>
      )}

      <CreateTrainerModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        existingTrainers={trainers}
        onCreated={(msg) => {
          notify(msg);
          load();
        }}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Trainer"
        message={`Are you sure you want to delete ${confirmDelete?.name}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          await fetch(`/api/admin/trainers/${confirmDelete.id}`, { method: 'DELETE' });
          setConfirmDelete(null);
          notify('Trainer deleted');
          load();
        }}
      />
    </>
  );
}
