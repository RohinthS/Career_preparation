import { useEffect, useState } from 'react';
import { Plus, Eye, Edit2, Search, X, Upload } from 'lucide-react';

const INITIAL_ACTIVITIES = [
  { id: 'PA-1', title: 'Two Pointers & Sliding Window Lab', module: 'Arrays & Strings', type: 'Coding Lab', batch: 'PY-2026-A', difficulty: 'Medium', dueDate: '2026-12-19', submitted: 28, total: 35, avgScore: 81, status: 'Live', maxMarks: 50, credits: 10 },
  { id: 'PA-2', title: 'OOP Inheritance & Polymorphism Quiz', module: 'OOP in Python', type: 'Quiz', batch: 'PY-2026-B', difficulty: 'Easy', dueDate: '2026-12-21', submitted: 14, total: 25, avgScore: 74, status: 'Needs Grading', maxMarks: 30, credits: 5 },
];

export default function TrainerPracticeActivitiesPage({ selectedBatch = 'All' }) {
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const [bankQuestions, setBankQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [toast, setToast] = useState('');

  const TAXONOMY = {
    'Aptitude & Reasoning': { Quantitative: ['Percentages', 'Time & Work'], 'Logical Reasoning': ['Puzzles', 'Number Series'] },
    'Technical Prep': { Python: ['Arrays & Strings', 'OOP'], SQL: ['Joins', 'Aggregations'] },
    'HR Prep': { 'Behavioral / STAR': ['Team Conflict', 'Leadership'] },
    Verbal: { Grammar: ['Subject-Verb Agreement', 'Tenses'] },
  };

  const [form, setForm] = useState({
    title: '',
    instructions: '',
    type: 'Coding Lab',
    category: 'Technical Prep',
    subCategory: 'Python',
    topic: 'Arrays & Strings',
    difficulty: 'Medium',
    batch: 'PY-2026-A',
    duration: 30,
    dueDate: '2026-12-25',
    maxMarks: 50,
    credits: 10,
    allowRetakes: true,
    instantFeedback: true,
    timerMode: false,
    notifyStudents: true,
    questions: [],
  });

  useEffect(() => {
    fetch('/api/admin/questions')
      .then((r) => r.json())
      .then((list) => Array.isArray(list) && setBankQuestions(list))
      .catch(() => {});
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setActivities((prev) => [
      { id: `PA-${Date.now().toString().slice(-3)}`, ...form, submitted: 0, total: 30, avgScore: 0, status: 'Live' },
      ...prev,
    ]);
    setCreateOpen(false);
    notify(`Created activity "${form.title}" with ${form.questions.length} question(s)`);
    setForm({ ...form, title: '', instructions: '', questions: [] });
  };

  const filtered = activities.filter((a) => {
    if (selectedBatch !== 'All' && a.batch !== selectedBatch) return false;
    if (tab !== 'All' && a.status !== tab) return false;
    if (search.trim()) return a.title.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Live', 'Draft', 'Needs Grading', 'Closed'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <button onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" /> Create Activity
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search activity..." className="w-full pl-9 pr-3 py-1.5 text-sm border rounded-lg" />
          </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Activity</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Due Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((act) => (
              <tr key={act.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3"><div className="font-semibold text-slate-900">{act.title}</div><div className="text-xs text-slate-400">{act.module}</div></td>
                <td className="px-4 py-3 text-xs">{act.type}</td>
                <td className="px-4 py-3 text-xs">{act.batch}</td>
                <td className="px-4 py-3 text-xs text-amber-600">{act.dueDate}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{act.status}</span></td>
                <td className="px-4 py-3 flex gap-1">
                  <button className="p-1.5 rounded hover:bg-slate-100 text-emerald-600"><Eye className="w-3.5 h-3.5" /></button>
                  <button className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Edit2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Centered Create Practice Activity Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Sticky Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Create Practice Activity</h3>
                <p className="text-xs text-slate-500">Configure drill details, categorization, and Question Bank items</p>
              </div>
              <button onClick={() => setCreateOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-5 overflow-y-auto flex-1 text-sm">
              {/* 1. Activity Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Activity Details</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Activity Title <span className="text-rose-500">*</span></label>
                  <input required placeholder="e.g. Python Arrays & Strings Drill" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Instructions</label>
                  <textarea rows={2} placeholder="Instructions for students..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Target Batch</label><input value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Duration (m)</label><input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label><select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label><input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg" /></div>
                </div>
              </div>

              {/* 2. Categorization & Settings */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Categorization &amp; Settings</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select value={form.category} onChange={(e) => { const firstSub = Object.keys(TAXONOMY[e.target.value])[0]; setForm({ ...form, category: e.target.value, subCategory: firstSub, topic: TAXONOMY[e.target.value][firstSub][0] }); }} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                      {Object.keys(TAXONOMY).map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Sub-Category</label>
                    <select value={form.subCategory} onChange={(e) => setForm({ ...form, subCategory: e.target.value, topic: TAXONOMY[form.category][e.target.value][0] })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                      {Object.keys(TAXONOMY[form.category] || {}).map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Topic</label>
                    <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                      {(TAXONOMY[form.category]?.[form.subCategory] || []).map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 text-xs pt-1">
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.allowRetakes} onChange={(e) => setForm({ ...form, allowRetakes: e.target.checked })} /> Allow Retakes</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.instantFeedback} onChange={(e) => setForm({ ...form, instantFeedback: e.target.checked })} /> Show Instant Feedback</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.timerMode} onChange={(e) => setForm({ ...form, timerMode: e.target.checked })} /> Timer Mode</label>
                </div>
              </div>

              {/* 3. Questions */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">3. Questions</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700">{form.questions.length} selected • {form.questions.length * 2} marks</span>
                  </div>
                  <button type="button" onClick={() => setBankPickerOpen(!bankPickerOpen)} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
                    + Select from Question Bank
                  </button>
                </div>

                {bankPickerOpen && (
                  <div className="bg-white p-3 rounded-lg border border-indigo-200 space-y-2">
                    <input value={bankSearch} onChange={(e) => setBankSearch(e.target.value)} placeholder="Search Question Bank..." className="w-full px-2.5 py-1.5 text-xs border rounded-lg" />
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {bankQuestions.filter((bq) => !bankSearch.trim() || bq.text?.toLowerCase().includes(bankSearch.toLowerCase())).map((bq) => {
                        const added = form.questions.includes(bq.text);
                        return (
                          <label key={bq.id} className="flex items-center gap-2 text-xs p-1.5 rounded hover:bg-slate-50 cursor-pointer">
                            <input type="checkbox" checked={added} onChange={() => setForm((f) => ({ ...f, questions: added ? f.questions.filter((q) => q !== bq.text) : [...f.questions, bq.text] }))} />
                            <span className="truncate font-medium text-slate-800">{bq.text}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <input value={newQuestionText} onChange={(e) => setNewQuestionText(e.target.value)} placeholder="Add quick custom question..." className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg" />
                  <button type="button" onClick={() => { if (!newQuestionText.trim()) return; setForm((f) => ({ ...f, questions: [...f.questions, newQuestionText.trim()] })); setNewQuestionText(''); }} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">+ Add</button>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 sticky bottom-0 bg-white">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.notifyStudents} onChange={(e) => setForm({ ...form, notifyStudents: e.target.checked })} /> Notify students when published
                </label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 text-xs border border-slate-200 rounded-lg font-semibold text-slate-700">Cancel</button>
                  <button type="submit" className="px-5 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Publish Activity</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
