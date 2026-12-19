import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit2,
  MoreVertical,
  FileText,
  Video,
  Presentation,
  Code2,
  List,
  LayoutGrid,
  X,
  Download,
  Copy,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from './AdminTableShell';

const TYPE_PILLS = {
  PDF: 'bg-rose-50 text-rose-700',
  Video: 'bg-sky-50 text-sky-700',
  Presentation: 'bg-amber-50 text-amber-700',
  Code: 'bg-indigo-50 text-indigo-700',
};

export default function ResourcesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [view, setView] = useState('list');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const defaultForm = {
    title: '',
    type: 'PDF',
    category: 'Technical Prep',
    subCategory: 'Python',
    topic: 'Arrays & Strings',
    batch: 'All Batches',
    url: '',
    meta: '2.4 MB',
    status: 'Published',
    notifyStudents: true,
  };
  const [form, setForm] = useState(defaultForm);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/resources')
      .then((r) => r.json())
      .then((list) =>
        setItems(
          list.map((r) => ({
            ...r,
            category: r.category || 'Technical Prep',
            subCategory: r.subCategory || r.course || 'Python',
            status: r.status || 'Published',
            meta: r.meta || (r.type === 'Video' ? '18 mins' : '2.1 MB'),
          }))
        )
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const getIcon = (type) => {
    if (type === 'Video') return <Video className="w-4 h-4 text-sky-600" />;
    if (type === 'Presentation') return <Presentation className="w-4 h-4 text-amber-600" />;
    if (type === 'Code') return <Code2 className="w-4 h-4 text-indigo-600" />;
    return <FileText className="w-4 h-4 text-rose-600" />;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      course: form.subCategory,
      usageCount: 0,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    if (editingId) {
      await fetch(`/api/admin/resources/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      notify(`Updated "${form.title}"`);
    } else {
      await fetch('/api/admin/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      notify(`Added "${form.title}"`);
    }
    setDrawerOpen(false);
    setEditingId(null);
    setForm(defaultForm);
    load();
  };

  const filtered = items.filter((r) => {
    if (tab !== 'All' && r.category !== tab) return false;
    if (typeFilter !== 'All' && r.type !== typeFilter) return false;
    if (statusFilter !== 'All' && r.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.topic?.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Category Tabs + Add Resource Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Aptitude & Reasoning', 'Technical Prep', 'HR Prep', 'Verbal'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(defaultForm);
            setDrawerOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Add Resource
        </button>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-slate-900">{items.length}</div><div className="text-xs text-slate-500">Total Resources</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-emerald-600">{items.filter((i) => i.status === 'Published').length}</div><div className="text-xs text-slate-500">Published</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-indigo-600">{items.reduce((a, b) => a + (b.usageCount || 0), 0)}</div><div className="text-xs text-slate-500">Total Views / Downloads</div></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"><div className="text-2xl font-bold text-amber-600">{items.filter((i) => i.status !== 'Published').length}</div><div className="text-xs text-slate-500">Draft / Pending</div></div>
      </div>

      {/* Unified Search & Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search resources or topics..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Types</option><option>PDF</option><option>Video</option><option>Presentation</option><option>Code</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Status</option><option>Published</option><option>Draft</option><option>Archived</option>
            </select>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
              <button onClick={() => setView('list')} className={`p-1.5 rounded ${view === 'list' ? 'bg-white shadow-xs' : ''}`}><List className="w-3.5 h-3.5" /></button>
              <button onClick={() => setView('grid')} className={`p-1.5 rounded ${view === 'grid' ? 'bg-white shadow-xs' : ''}`}><LayoutGrid className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading resources...</div>
        ) : view === 'list' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-4 py-3">Resource</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Category • Topic</th><th className="px-4 py-3">Views</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-slate-100 shrink-0">{getIcon(r.type)}</div>
                        <div><div className="font-semibold text-slate-900">{r.title}</div><div className="text-xs text-slate-400">{r.meta}</div></div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${TYPE_PILLS[r.type] || 'bg-slate-100'}`}>{r.type}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-600">{r.category} • {r.subCategory} • {r.topic}</td>
                    <td className="px-4 py-3 text-xs font-semibold">{r.usageCount}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{r.updatedAt}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : r.status === 'Draft' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{r.status}</span></td>
                    <td className="px-4 py-3 relative">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setPreviewItem(r)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { setEditingId(r.id); setForm({ ...defaultForm, ...r }); setDrawerOpen(true); }} className="p-1.5 rounded hover:bg-slate-100 text-indigo-600"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setOpenMenuId(openMenuId === r.id ? null : r.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><MoreVertical className="w-3.5 h-3.5" /></button>
                      </div>
                      {openMenuId === r.id && (
                        <div className="absolute right-4 top-10 z-20 w-36 bg-white rounded-xl shadow-lg border py-1 text-xs">
                          <button onClick={() => { setOpenMenuId(null); notify(`Downloading ${r.title}`); }} className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"><Download className="w-3.5 h-3.5" /> Download</button>
                          <button onClick={async () => { await fetch('/api/admin/resources', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r, id: undefined, title: `${r.title} (Copy)`, status: 'Draft' }) }); setOpenMenuId(null); load(); }} className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"><Copy className="w-3.5 h-3.5" /> Duplicate</button>
                          <button onClick={() => { setOpenMenuId(null); setConfirmDelete(r); }} className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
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
            {filtered.map((r) => (
              <div key={r.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${TYPE_PILLS[r.type] || 'bg-slate-100'}`}>{r.type}</span><span className="text-xs text-slate-400">{r.meta}</span></div>
                <div className="font-bold text-sm text-slate-900">{r.title}</div>
                <div className="text-xs text-slate-500">{r.category} • {r.topic}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Centered Add / Edit Dialog */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{editingId ? 'Edit Learning Resource' : 'Add Learning Resource'}</h3>
                <p className="text-xs text-slate-500">Organize study materials and distribute them to students</p>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto flex-1 text-sm">
              {/* 1. Basic Info */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Basic Info</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Title <span className="text-rose-500">*</span></label>
                  <input required placeholder="e.g. Python DSA Cheat Sheet" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                  <textarea rows={2} placeholder="Brief overview of what students will learn..." value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              {/* 2. Categorization */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Categorization</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                      <option>Aptitude &amp; Reasoning</option><option>Technical Prep</option><option>HR Prep</option><option>Verbal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Sub-Category</label>
                    <input placeholder="e.g. Python" value={form.subCategory} onChange={(e) => setForm({ ...form, subCategory: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Topic</label>
                    <input placeholder="e.g. Arrays & Strings" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg" />
                  </div>
                </div>
              </div>

              {/* 3. Content & Audience */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">3. Content &amp; Audience</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Type</label>
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                      <option>PDF</option><option>Video</option><option>Presentation</option><option>Code</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                      <option>Published</option><option>Draft</option><option>Archived</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">External URL or File Link</label>
                  <input placeholder="https://... or YouTube embed link" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 sticky bottom-0 bg-white">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.notifyStudents} onChange={(e) => setForm({ ...form, notifyStudents: e.target.checked })} className="rounded text-indigo-600" />
                  Notify students when published
                </label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
                    {editingId ? 'Save Changes' : form.status === 'Draft' ? 'Save as Draft' : 'Publish Resource'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-3 text-sm">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-slate-900">{previewItem.title}</h3><button onClick={() => setPreviewItem(null)}><X className="w-4 h-4" /></button></div>
            <div className="text-xs text-slate-600">Type: {previewItem.type} • {previewItem.category} • {previewItem.topic}</div>
            <div className="p-6 bg-slate-50 rounded-xl border text-center text-xs text-slate-500">Resource Preview ({previewItem.meta})</div>
          </div>
        </div>
      )}

      <ConfirmDialog open={!!confirmDelete} title="Delete Resource" message={`Delete "${confirmDelete?.title}"?`} onCancel={() => setConfirmDelete(null)} onConfirm={async () => { await fetch(`/api/admin/resources/${confirmDelete.id}`, { method: 'DELETE' }); setConfirmDelete(null); notify('Deleted'); load(); }} />
    </div>
  );
}
