import { useEffect, useState } from 'react';
import { Plus, Pin, Copy, Trash2, X, Megaphone, Bell, Mail, Smartphone } from 'lucide-react';
import AdminTableShell, { ConfirmDialog } from './AdminTableShell';

export default function AnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmUrgent, setConfirmUrgent] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    title: '',
    body: '',
    category: 'Placement',
    ctaLabel: 'View Details',
    ctaUrl: '',
    audiences: ['All Students'],
    priority: 'Normal',
    pinned: false,
    requireAck: false,
    deliveryMode: 'Live',
    expiryDate: '2026-12-31',
    channels: ['In-App Bell', 'Email'],
  });

  const load = () => {
    setLoading(true);
    fetch('/api/admin/announcements')
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const toggleArr = (key, val) => {
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter((x) => x !== val) : [...f[key], val],
    }));
  };

  const saveAnnouncement = async () => {
    await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        audience: form.audiences.join(', '),
        date: new Date().toISOString().slice(0, 10),
        status: form.deliveryMode,
        readCount: 0,
        totalRecipients: form.audiences.includes('All Students') ? 500 : 120,
      }),
    });
    setDrawerOpen(false);
    setConfirmUrgent(false);
    notify(`Announcement "${form.title}" (${form.deliveryMode}) saved`);
    setForm({ ...form, title: '', body: '' });
    load();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.priority === 'Urgent' && form.deliveryMode === 'Live') {
      setConfirmUrgent(true);
    } else {
      saveAnnouncement();
    }
  };

  const sorted = [...items]
    .filter(
      (i) =>
        (priorityFilter === 'All' || (i.priority || 'Normal') === priorityFilter) &&
        (statusFilter === 'All' || (i.status || 'Live') === statusFilter)
    )
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const recipientCount = form.audiences.includes('All Students') ? 500 : form.audiences.length * 45;

  return (
    <>
      {toast && <div className="mb-3 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      <AdminTableShell
        title="Announcements Command Center"
        subtitle="Create, target, schedule, and track institutional broadcasts."
        loading={loading}
        rows={sorted}
        kpis={[
          { label: 'Active / Live', value: items.filter((i) => i.status === 'Live' || i.status === 'Sent').length },
          { label: 'Scheduled', value: items.filter((i) => i.status === 'Scheduled').length },
          { label: 'Drafts', value: items.filter((i) => i.status === 'Draft').length },
          { label: 'Avg. Read Rate', value: '84%' },
        ]}
        actions={
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> New Announcement
          </button>
        }
        filters={
          <>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Priorities</option>
              <option value="Normal">Normal</option>
              <option value="Important">Important</option>
              <option value="Urgent">Urgent</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Status</option>
              <option value="Live">Live</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Draft">Draft</option>
            </select>
          </>
        }
        columns={[
          {
            key: 'title',
            label: 'Announcement',
            render: (r) => (
              <div className="flex items-start gap-2">
                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${r.priority === 'Urgent' ? 'bg-rose-500' : r.priority === 'Important' ? 'bg-amber-500' : 'bg-slate-400'}`} />
                <div>
                  <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                    {r.pinned && <Pin className="w-3.5 h-3.5 text-indigo-600" />}
                    {r.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate max-w-xs">{r.body || r.message}</div>
                </div>
              </div>
            ),
          },
          { key: 'category', label: 'Category', render: (r) => <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-medium">{r.category || 'General'}</span> },
          { key: 'audience', label: 'Audience', render: (r) => <span className="text-xs text-slate-600">{r.audience}</span> },
          { key: 'status', label: 'Status', render: (r) => <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{r.status}</span> },
          {
            key: 'readRate',
            label: 'Read Progress',
            render: (r) => {
              const pct = r.totalRecipients ? Math.round(((r.readCount || 420) / r.totalRecipients) * 100) : 84;
              return (
                <div className="w-28">
                  <div className="flex justify-between text-[11px] text-slate-500 mb-0.5"><span>{pct}%</span></div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-600" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            },
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1">
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/announcements/${r.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pinned: !r.pinned }) });
                    load();
                  }}
                  title="Pin/Unpin"
                  className="p-1.5 rounded hover:bg-slate-100 text-indigo-600"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={async () => {
                    await fetch('/api/admin/announcements', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r, id: undefined, title: `${r.title} (Copy)`, status: 'Draft' }) });
                    load();
                  }}
                  title="Duplicate"
                  className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setConfirmDelete(r)} title="Delete" className="p-1.5 rounded hover:bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ),
          },
        ]}
      />

      {/* Two-Column Centered Modal */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col">
            <div className="bg-slate-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold">Create Announcement</h3>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
              {/* Left: Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Headline <span className="text-rose-500">*</span></label>
                  <input required placeholder="e.g. TCS Digital Registration Closing Soon" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message Body <span className="text-rose-500">*</span></label>
                  <textarea required rows={4} placeholder="Write announcement details..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                      <option>Placement</option><option>Assessment</option><option>General</option><option>Workshop</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                    <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                      <option>Normal</option><option>Important</option><option>Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Audience (Est. {recipientCount} recipients)</label>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {['All Students', 'Full Stack', 'Python', 'Trainers'].map((a) => (
                      <button type="button" key={a} onClick={() => toggleArr('audiences', a)} className={`px-2.5 py-1 rounded-lg border font-medium ${form.audiences.includes(a) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery</label>
                    <select value={form.deliveryMode} onChange={(e) => setForm({ ...form, deliveryMode: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                      <option value="Live">Publish Now</option>
                      <option value="Scheduled">Schedule for Later</option>
                      <option value="Draft">Save as Draft</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Auto-Expiry Date</label>
                    <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} /> Pin to top</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.requireAck} onChange={(e) => setForm({ ...form, requireAck: e.target.checked })} /> Require &quot;I have read this&quot;</label>
                </div>

                <div className="flex flex-wrap gap-3 text-xs pt-1">
                  <span className="font-semibold text-slate-700">Channels:</span>
                  {[
                    { label: 'In-App Bell', icon: Bell },
                    { label: 'FCM Push', icon: Smartphone },
                    { label: 'Email', icon: Mail },
                  ].map((ch) => (
                    <label key={ch.label} className="inline-flex items-center gap-1">
                      <input type="checkbox" checked={form.channels.includes(ch.label)} onChange={() => toggleArr('channels', ch.label)} /> {ch.label}
                    </label>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-xs border rounded-lg">Cancel</button>
                  <button type="submit" className="px-5 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold">
                    {form.deliveryMode === 'Live' ? 'Publish Announcement' : `Save as ${form.deliveryMode}`}
                  </button>
                </div>
              </div>

              {/* Right: Live Student Preview */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 h-fit space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Live Student Preview</div>
                <div className={`bg-white rounded-xl border p-5 shadow-xs space-y-3 ${form.priority === 'Urgent' ? 'border-rose-300' : 'border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700">{form.category}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${form.priority === 'Urgent' ? 'bg-rose-100 text-rose-700' : form.priority === 'Important' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                      {form.priority}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{form.title || 'Announcement Headline'}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{form.body || 'Your announcement message will appear here...'}</p>
                  {form.requireAck && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="inline-block px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">I have read this</span>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmUrgent}
        title="Confirm Urgent Broadcast"
        message={`Send this URGENT announcement to ${recipientCount} recipients immediately?`}
        onCancel={() => setConfirmUrgent(false)}
        onConfirm={saveAnnouncement}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Announcement"
        message={`Delete "${confirmDelete?.title}"?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          await fetch(`/api/admin/announcements/${confirmDelete.id}`, { method: 'DELETE' });
          setConfirmDelete(null);
          notify('Deleted');
          load();
        }}
      />
    </>
  );
}
