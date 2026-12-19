import { useState } from 'react';
import { Plus, Sparkles, Upload, Trash2, Lock, Unlock, Search, X } from 'lucide-react';

export function TrainerQuestionBankPage({ questions, onAddQuestion, onDeleteQuestion }) {
  const [search, setSearch] = useState('');
  const [diff, setDiff] = useState('All');
  const [text, setText] = useState('');

  const filtered = questions.filter(
    (q) => (diff === 'All' || q.difficulty === diff) && q.text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Question Bank</h2>
          <p className="text-xs text-slate-500">Add, search, filter, upload Excel, or AI-generate questions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onAddQuestion({ id: `TQ-${Date.now().toString().slice(-3)}`, category: 'Technical', type: 'Single-Correct MCQ', difficulty: 'Medium', text: '[AI Generated] Explain Python list comprehension vs generator.', options: ['Memory', 'Speed', 'Both', 'None'], answer: 'Both' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Generate
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Excel Upload
            <input type="file" accept=".xlsx,.csv" className="hidden" onChange={() => alert('Questions imported from Excel!')} />
          </label>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAddQuestion({ id: `TQ-${Date.now().toString().slice(-3)}`, category: 'Technical', type: 'Single-Correct MCQ', difficulty: 'Medium', text, options: ['A', 'B', 'C', 'D'], answer: 'A' });
          setText('');
        }}
        className="flex gap-2"
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Quick add a new question..." className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Add</button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex justify-between gap-2">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions..." className="w-full pl-9 pr-3 py-1.5 text-sm border rounded-lg" />
          </div>
          <select value={diff} onChange={(e) => setDiff(e.target.value)} className="text-xs border rounded-lg px-2.5 py-1.5">
            <option value="All">All Difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option>
          </select>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Question</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Difficulty</th><th className="px-4 py-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((q) => (
              <tr key={q.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{q.text}</td>
                <td className="px-4 py-3">{q.category}</td>
                <td className="px-4 py-3">{q.difficulty}</td>
                <td className="px-4 py-3"><button onClick={() => onDeleteQuestion(q.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PracticeActivitiesPage({ activities, selectedBatch, onAddActivity }) {
  const [title, setTitle] = useState('');
  const list = selectedBatch === 'All' ? activities : activities.filter((a) => a.batch === selectedBatch);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Practice Activities</h2>
          <p className="text-xs text-slate-500">Create coding exercises, assignments, and MCQ practice sets.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onAddActivity({ id: `ACT-${Date.now().toString().slice(-3)}`, title, type: 'Coding', batch: selectedBatch === 'All' ? 'PY-2026-A' : selectedBatch, dueDate: '2026-12-26', submissions: 0, total: 20, status: 'Active' });
            setTitle('');
          }}
          className="flex gap-2"
        >
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New activity title..." className="px-3 py-1.5 text-sm bg-white border rounded-lg" />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">+ Create</button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Submissions</th><th className="px-4 py-3">Due Date</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">{a.title}</td>
                <td className="px-4 py-3">{a.type}</td>
                <td className="px-4 py-3">{a.batch}</td>
                <td className="px-4 py-3">{a.submissions} / {a.total}</td>
                <td className="px-4 py-3">{a.dueDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TrainerAssessmentsPage({ assessments, batches, batchModuleCompletion, selectedBatch, courses = [], onCreateAssessment }) {
  const activeBatches = selectedBatch === 'All' ? batches : [selectedBatch];
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    course: courses[0]?.name || 'Python & DSA',
    moduleId: courses[0]?.modules?.[0]?.id || 'MOD-1',
    duration: 60,
    totalMarks: 100,
    passMarks: 40,
    schedule: '2026-12-26 10:00',
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onCreateAssessment({
      id: `ASM-T${Date.now().toString().slice(-3)}`,
      ...form,
      attemptsByBatch: {},
    });
    setModalOpen(false);
    setForm({ ...form, title: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Assessments (Batch-wise Access)</h2>
          <p className="text-xs text-slate-500">
            Assessments automatically unlock for a batch when its linked module is marked completed in My Courses.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Assessment
        </button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Assessment</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Duration / Marks</th><th className="px-4 py-3">Batch Unlock Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assessments.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">{a.title}</td>
                <td className="px-4 py-3">{a.course}</td>
                <td className="px-4 py-3">{a.duration}m • {a.totalMarks} marks</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {activeBatches.map((b) => {
                      const unlocked = !!batchModuleCompletion?.[b]?.[a.moduleId];
                      return (
                        <span key={b} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${unlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {unlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                          {b}: {unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Create Assessment</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <input required placeholder="Assessment Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="px-3 py-2 text-sm border rounded-lg">
                {courses.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <select value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value })} className="px-3 py-2 text-sm border rounded-lg">
                {courses.flatMap((c) => c.modules).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" placeholder="Duration (m)" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} className="px-3 py-2 text-sm border rounded-lg" />
              <input type="number" placeholder="Total Marks" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })} className="px-3 py-2 text-sm border rounded-lg" />
              <input type="number" placeholder="Pass Marks" value={form.passMarks} onChange={(e) => setForm({ ...form, passMarks: Number(e.target.value) })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <input placeholder="Schedule (e.g. 2026-12-26 10:00)" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-emerald-600 text-white rounded-lg font-semibold">Create</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
