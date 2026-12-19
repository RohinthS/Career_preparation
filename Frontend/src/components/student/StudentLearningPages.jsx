import { useState } from 'react';
import { Bookmark, Play, X, Code2, Send, Copy, Eye, RotateCcw, Trash2 } from 'lucide-react';

function KpiStrip({ items }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((k) => (
        <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-2xl font-bold text-slate-900">{k.value}</div>
          <div className="text-xs text-slate-500 mt-0.5">{k.label}</div>
        </div>
      ))}
    </div>
  );
}

function DedicatedHeader({ title, subtitle, onClose }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 shadow-xs flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700"
        >
          ← Back
        </button>
        <div>
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>
      <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

export function AptitudePage({ onBookmark }) {
  const [tab, setTab] = useState('All');
  const [diff, setDiff] = useState('All');
  const [active, setActive] = useState(null);
  const [selectedAns, setSelectedAns] = useState('');

  const topics = [
    { id: 'APT-1', title: 'Percentages & Profit/Loss', cat: 'Quantitative', diff: 'Easy', subtopics: 5, progress: 100, accuracy: 88, formula: 'Net % = x + y + (xy / 100)', q: 'If price increases by 20% and decreases by 20%, net change?', opts: ['0%', '4% decrease', '4% increase', '2% decrease'], ans: '4% decrease' },
    { id: 'APT-2', title: 'Time, Speed & Distance', cat: 'Quantitative', diff: 'Medium', subtopics: 4, progress: 65, accuracy: 76, formula: 'Speed = Distance / Time (km/h × 5/18 = m/s)', q: 'A 150m train crosses a pole in 15s. Speed in km/h?', opts: ['36 km/h', '45 km/h', '54 km/h', '60 km/h'], ans: '36 km/h' },
    { id: 'APT-3', title: 'Number Series & Puzzles', cat: 'Logical Reasoning', diff: 'Medium', subtopics: 6, progress: 40, accuracy: 72, formula: 'Check 1st & 2nd order differences', q: 'Next in 2, 6, 12, 20, 30, ?', opts: ['40', '42', '44', '46'], ans: '42' },
    { id: 'APT-4', title: 'Bar & Pie Chart Interpretation', cat: 'Data Interpretation', diff: 'Hard', subtopics: 4, progress: 0, accuracy: 0, formula: '% Share = (Part / Total) × 100', q: 'If Q1 is 25% of 400, what is Q1?', opts: ['80', '100', '120', '150'], ans: '100' },
  ];

  const openTopic = (t) => {
    setActive(t);
    setSelectedAns('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (active) {
    return (
      <div className="space-y-4">
        <DedicatedHeader title={active.title} subtitle={`${active.cat} • ${active.diff}`} onClose={() => setActive(null)} />
        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <div className="font-bold text-sky-800 mb-1">Formula Cheat Sheet</div>
          <div className="font-mono">{active.formula}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-400">Quick Practice</span>
            <button onClick={() => onBookmark && onBookmark({ id: active.id, text: active.q, source: 'Aptitude & Reasoning', diff: active.diff })} className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1 hover:underline">
              <Bookmark className="w-3.5 h-3.5" /> Save Question
            </button>
          </div>
          <p className="text-sm font-semibold text-slate-900">{active.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {active.opts.map((o) => (
              <button
                key={o}
                onClick={() => setSelectedAns(o)}
                className={`text-left px-4 py-2.5 rounded-lg border text-xs font-medium ${
                  selectedAns === o
                    ? o === active.ans
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : 'bg-rose-50 border-rose-400 text-rose-800'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
          {selectedAns && (
            <div className={`p-3 rounded-lg text-xs font-semibold ${selectedAns === active.ans ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
              {selectedAns === active.ans ? 'Correct! Great job.' : `Incorrect. Correct answer: ${active.ans}`}
            </div>
          )}
        </div>
      </div>
    );
  }

  const filtered = topics.filter((t) => {
    if (tab === 'Not Started' && t.progress > 0) return false;
    if (tab === 'Completed' && t.progress < 100) return false;
    if (!['All', 'Not Started', 'Completed'].includes(tab) && t.cat !== tab) return false;
    if (diff !== 'All' && t.diff !== diff) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Topics Completed', value: '8 / 14' }, { label: 'Questions Solved', value: '245' }, { label: 'Avg. Accuracy', value: '79%' }, { label: 'Daily Streak', value: '6 Days' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Quantitative', 'Logical Reasoning', 'Data Interpretation', 'Not Started', 'Completed'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <select value={diff} onChange={(e) => setDiff(e.target.value)} className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
          <option value="All">All Difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex justify-between items-start">
              <div><div className="text-xs font-semibold text-sky-600">{t.cat} • {t.diff}</div><h3 className="font-bold text-slate-900">{t.title}</h3><div className="text-xs text-slate-400">{t.subtopics} sub-topics</div></div>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{t.accuracy}% acc.</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-sky-600" style={{ width: `${t.progress}%` }} /></div>
            <button onClick={() => openTopic(t)} className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5">
              <Play className="w-3.5 h-3.5" /> {t.progress > 0 ? 'Resume' : 'Start'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TechnicalPrepPage({ onBookmark }) {
  const [tab, setTab] = useState('All');
  const [active, setActive] = useState(null);
  const items = [
    { id: 'TEC-1', title: 'Arrays, Two Pointers & Sliding Window', track: 'DSA', diff: 'Medium', progress: 85, notes: 'Use two pointers on sorted arrays to reduce O(n^2) brute force to O(n).', snippet: 'let l = 0, r = nums.length - 1;\nwhile (l < r) { ... }' },
    { id: 'TEC-2', title: 'React Hooks, State & REST APIs', track: 'Web Dev / MERN', diff: 'Medium', progress: 65, notes: 'Always clean up subscriptions or abort controllers inside useEffect.', snippet: 'useEffect(() => { fetch("/api/data"); }, []);' },
    { id: 'TEC-3', title: 'SQL Joins, Indexing & Normalization', track: 'SQL & DBMS', diff: 'Hard', progress: 40, notes: 'B-Tree indexes speed up WHERE and JOIN lookups.', snippet: 'SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON u.id = o.user_id;' },
  ];

  const openItem = (item) => {
    setActive(item);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (active) {
    return (
      <div className="space-y-4">
        <DedicatedHeader title={active.title} subtitle={`${active.track} • ${active.diff}`} onClose={() => setActive(null)} />
        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <strong>Concept Notes:</strong> {active.notes}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-400">Code Reference</span>
            <button onClick={() => navigator.clipboard?.writeText(active.snippet)} className="text-xs font-semibold text-sky-600 inline-flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> Copy</button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-900 text-emerald-300 text-xs whitespace-pre-wrap break-words">{active.snippet}</pre>
          <button onClick={() => onBookmark && onBookmark({ id: active.id, text: active.title, source: 'Technical Prep', diff: active.diff })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold">
            <Bookmark className="w-3.5 h-3.5 text-amber-500" /> Save to Vault
          </button>
        </div>
      </div>
    );
  }

  const filtered = tab === 'All' ? items : items.filter((i) => i.track === tab);

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Core Modules Done', value: '11 / 16' }, { label: 'Coding Problems Solved', value: '84' }, { label: 'Avg. Score', value: '81%' }, { label: 'Bookmarks', value: '9' }]} />
      <div className="flex flex-wrap gap-1.5">
        {['All', 'DSA', 'Web Dev / MERN', 'SQL & DBMS'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((i) => (
          <div key={i.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex justify-between items-start"><div><span className="text-xs font-semibold text-sky-600">{i.track} • {i.diff}</span><h3 className="font-bold text-slate-900">{i.title}</h3></div><span className="text-xs font-bold text-slate-700">{i.progress}%</span></div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-sky-600" style={{ width: `${i.progress}%` }} /></div>
            <button onClick={() => openItem(i)} className="w-full py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><Code2 className="w-3.5 h-3.5" /> Practice</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HrPrepPage() {
  const [active, setActive] = useState(null);
  const [draft, setDraft] = useState('');
  const prompts = [
    { id: 'HR-1', q: 'Tell me about yourself and your technical journey.', framework: 'Present-Past-Future', status: 'Reviewed', sample: 'Start with your degree/track, highlight 2 key projects, and connect to the target role.' },
    { id: 'HR-2', q: 'Describe a time you resolved a conflict in a team project.', framework: 'STAR Method', status: 'Draft Saved', sample: 'Situation -> Task -> Action (active listening) -> Result (delivered on time).' },
  ];

  const openPrompt = (p) => {
    setActive(p);
    setDraft('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (active) {
    return (
      <div className="space-y-4">
        <DedicatedHeader title={active.q} subtitle={`${active.framework} • ${active.status}`} onClose={() => setActive(null)} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-2">
            <label className="block text-xs font-bold text-slate-700">Your STAR Answer</label>
            <textarea rows={6} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write your STAR answer..." className="w-full p-3 text-xs border border-slate-200 rounded-xl" />
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-2">
            <div className="text-xs font-bold text-slate-900">Sample Structure</div>
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-900">{active.sample}</div>
          </div>
        </div>
        <div className="flex justify-end">
          <button onClick={() => setActive(null)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold"><Send className="w-3.5 h-3.5" /> Request Trainer Review</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Questions Reviewed', value: '12' }, { label: 'Drafts Saved', value: '5' }, { label: 'Confidence Score', value: '82%' }, { label: 'Trainer Reviews Pending', value: '1' }]} />
      <div className="space-y-3">
        {prompts.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex justify-between items-center">
            <div><div className="font-bold text-slate-900 text-sm">{p.q}</div><div className="text-xs text-slate-500">{p.framework} • {p.status}</div></div>
            <button onClick={() => openPrompt(p)} className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">Draft Answer</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VerbalPage({ onBookmark }) {
  const [active, setActive] = useState(null);
  const modules = [
    { id: 'VRB-1', title: 'Subject-Verb Agreement & Tenses', cat: 'Grammar', count: 25, tip: 'Singular subjects take singular verbs; collective nouns usually take singular verbs.' },
    { id: 'VRB-2', title: 'Inference & Main Idea Passages', cat: 'Reading Comprehension', count: 15, tip: 'Read the first and last sentences of each paragraph to anchor the central idea.' },
  ];

  const openModule = (m) => {
    setActive(m);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (active) {
    return (
      <div className="space-y-4">
        <DedicatedHeader title={active.title} subtitle={`${active.cat} • ${active.count} Questions`} onClose={() => setActive(null)} />
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Quick Rule:</strong> {active.tip}
        </div>
        <button onClick={() => onBookmark && onBookmark({ id: active.id, text: active.title, source: 'Verbal', diff: 'Medium' })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold">
          <Bookmark className="w-3.5 h-3.5 text-amber-500" /> Save to Vault
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Lessons Completed', value: '9 / 12' }, { label: 'Reading Accuracy', value: '78%' }, { label: 'Grammar Score', value: '84%' }, { label: 'Practice Streak', value: '5 Days' }]} />
      <div className="space-y-3">
        {modules.map((m) => (
          <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex justify-between items-center">
            <div><div className="text-xs font-semibold text-sky-600">{m.cat} • {m.count} Qs</div><div className="font-bold text-slate-900">{m.title}</div></div>
            <button onClick={() => openModule(m)} className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">Start Practice</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SavedQuestionsPage({ saved, onRemove, onToggleMastered }) {
  const [active, setActive] = useState(null);

  const openSaved = (s) => {
    setActive(s);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (active) {
    return (
      <div className="space-y-4">
        <DedicatedHeader title="Solution & Revision Notes" subtitle={`${active.source} • ${active.diff}`} onClose={() => setActive(null)} />
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <p className="text-sm font-semibold text-slate-900">{active.text}</p>
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-900">
            <strong>Revision Tip:</strong> Review the core formula/pattern in {active.source} and mark as Mastered once solved in under 60s.
          </div>
          <button onClick={() => { onToggleMastered(active.id); setActive(null); }} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
            {active.mastered ? 'Mastered' : 'Mark Mastered'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Total Saved', value: saved.length }, { label: 'Aptitude & Verbal', value: 1 }, { label: 'Technical', value: 1 }, { label: 'Mastered', value: saved.filter((s) => s.mastered).length }]} />
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Question</th><th className="px-4 py-3">Module</th><th className="px-4 py-3">Difficulty</th><th className="px-4 py-3">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {saved.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{s.text}</td>
                <td className="px-4 py-3 text-xs">{s.source}</td>
                <td className="px-4 py-3 text-xs">{s.diff}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openSaved(s)} title="View Solution" className="p-1 text-sky-600 hover:bg-sky-50 rounded"><Eye className="w-3.5 h-3.5" /></button>
                  <button onClick={() => openSaved(s)} title="Retry" className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><RotateCcw className="w-3.5 h-3.5" /></button>
                  <button onClick={() => onToggleMastered(s.id)} className="text-xs font-semibold text-emerald-600 hover:underline">{s.mastered ? 'Mastered' : 'Mark Mastered'}</button>
                  <button onClick={() => onRemove(s.id)} title="Delete" className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
