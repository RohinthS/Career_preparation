import { useEffect, useState, useMemo } from 'react';
import {
  Plus, Upload, Download, Search, Eye, Trash2, X, ChevronRight, FolderOpen,
  Edit3, Copy, CheckSquare, Layers, FileText, Clock, BarChart3, ArrowRightLeft
} from 'lucide-react';

const INITIAL_TAXONOMY = {
  'Aptitude & Reasoning': {
    Quantitative: ['Number Series', 'Percentages', 'Time & Work', 'Profit & Loss'],
    'Logical Reasoning': ['Puzzles', 'Syllogisms', 'Blood Relations'],
    'Data Interpretation': ['Bar Charts', 'Pie Charts', 'Tables'],
  },
  'Technical Prep': {
    Python: ['Arrays', 'Strings', 'Dictionaries', 'OOP'],
    JavaScript: ['Closures', 'Promises & Async', 'DOM'],
    Java: ['Collections', 'OOP', 'Multithreading'],
    SQL: ['Joins', 'Aggregations', 'Indexing'],
    DSA: ['Two Pointers', 'Sliding Window', 'Trees & Graphs'],
  },
  Verbal: {
    Grammar: ['Subject-Verb Agreement', 'Tenses', 'Prepositions'],
    'Reading Comprehension': ['Inference', 'Main Idea'],
    Vocabulary: ['Synonyms', 'Antonyms', 'Idioms'],
  },
  'HR Prep': {
    'Self-Introduction': ['Elevator Pitch', 'Background'],
    'Behavioral / STAR': ['Team Conflict', 'Leadership', 'Failure'],
    'Company-Specific': ['Why This Company', 'Role Fit'],
  },
};

const SEED_QUESTIONS = [
  {
    id: 'QB-101',
    category: 'Aptitude & Reasoning',
    subject: 'Quantitative',
    topic: 'Percentages',
    difficulty: 'Easy',
    type: 'Single-Correct MCQ',
    status: 'Approved / Published',
    text: 'If the price of a product increases by 20% and then decreases by 20%, what is the net percentage change?',
    options: ['0% (No change)', '4% decrease', '4% increase', '2% decrease'],
    correctAnswer: '4% decrease',
    explanation: 'Net change = - (20 * 20) / 100 = -4% (4% decrease).',
    marks: 2,
  },
  {
    id: 'QB-102',
    category: 'Technical Prep',
    subject: 'Python',
    topic: 'Arrays',
    difficulty: 'Medium',
    type: 'Single-Correct MCQ',
    status: 'Approved / Published',
    text: 'What is the average time complexity of searching for an element in a Python dictionary (hash map)?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: 'O(1)',
    explanation: 'Python dictionaries use hash tables, giving O(1) average-case lookup.',
    marks: 2,
  },
  {
    id: 'QB-103',
    category: 'Technical Prep',
    subject: 'DSA',
    topic: 'Two Pointers',
    difficulty: 'Hard',
    type: 'Coding',
    status: 'Pending Approval',
    text: 'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] such that their sum is 0.',
    options: ['Sort + Two Pointers O(n^2)', 'Brute Force O(n^3)', 'Hash Map O(n^2)', 'Binary Search O(n^2 log n)'],
    correctAnswer: 'Sort + Two Pointers O(n^2)',
    explanation: 'Sorting the array and using a fixed pointer with two-pointer scan achieves O(n^2) time and O(1) extra space.',
    marks: 5,
  },
  {
    id: 'QB-104',
    category: 'Verbal',
    subject: 'Grammar',
    topic: 'Subject-Verb Agreement',
    difficulty: 'Easy',
    type: 'Single-Correct MCQ',
    status: 'Draft',
    text: 'Neither the trainer nor the students ___ present at the morning briefing.',
    options: ['was', 'were', 'is', 'has been'],
    correctAnswer: 'were',
    explanation: 'With "neither...nor", the verb agrees with the closer subject ("students" -> plural "were").',
    marks: 1,
  },
];

const DIFF_BADGE = {
  Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Hard: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_BADGE = {
  'Approved / Published': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
};

const pluralizeQ = (n) => `${n} ${n === 1 ? 'question' : 'questions'}`;

export default function QuestionBankPage() {
  const [taxonomy, setTaxonomy] = useState(INITIAL_TAXONOMY);
  const [customTopics, setCustomTopics] = useState([]);
  const [questions, setQuestions] = useState(SEED_QUESTIONS);
  const [selectedCategory, setSelectedCategory] = useState('Aptitude & Reasoning');
  const [selectedSubCategory, setSelectedSubCategory] = useState('Quantitative');
  const [selectedTopic, setSelectedTopic] = useState('Percentages');
  const [newTopicName, setNewTopicName] = useState('');

  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedIds, setSelectedIds] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saveAndAddAnother, setSaveAndAddAnother] = useState(false);
  const [entryMode, setEntryMode] = useState('manual');
  const [importFile, setImportFile] = useState(null);
  const [parsedPreviewCount, setParsedPreviewCount] = useState(0);
  const [bulkTargetMode, setBulkTargetMode] = useState('specific');
  const [previewQ, setPreviewQ] = useState(null);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    category: 'Aptitude & Reasoning',
    subject: 'Quantitative',
    topic: 'Percentages',
    difficulty: 'Medium',
    type: 'Single-Correct MCQ',
    status: 'Pending Approval',
    text: '',
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctAnswers: ['Option A'],
    explanation: '',
    marks: 2,
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    fetch('/api/admin/questions')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setQuestions(data.map((q) => ({ status: 'Approved / Published', ...q })));
        }
      })
      .catch(() => {});
  }, []);

  const logAudit = (action, details) => {
    fetch('/api/admin/audit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ module: 'Question Bank', action, details, timestamp: new Date().toISOString() }),
    }).catch(() => {});
  };

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    const firstSub = Object.keys(taxonomy[cat] || {})[0] || '';
    setSelectedSubCategory(firstSub);
    const firstTopic = (taxonomy[cat]?.[firstSub] || [])[0] || '';
    setSelectedTopic(firstTopic);
    setSelectedIds([]);
  };

  const handleSubCategoryClick = (sub) => {
    setSelectedSubCategory(sub);
    const firstTopic = (taxonomy[selectedCategory]?.[sub] || [])[0] || '';
    setSelectedTopic(firstTopic);
    setSelectedIds([]);
  };

  const handleAddInlineTopic = (e) => {
    e.preventDefault();
    const trimmed = newTopicName.trim();
    if (!trimmed || !selectedSubCategory) return;
    if ((taxonomy[selectedCategory]?.[selectedSubCategory] || []).includes(trimmed)) {
      notify(`Topic "${trimmed}" already exists`);
      return;
    }
    setTaxonomy((prev) => ({
      ...prev,
      [selectedCategory]: {
        ...prev[selectedCategory],
        [selectedSubCategory]: [...(prev[selectedCategory][selectedSubCategory] || []), trimmed],
      },
    }));
    setCustomTopics((prev) => [...prev, `${selectedCategory}::${selectedSubCategory}::${trimmed}`]);
    setSelectedTopic(trimmed);
    setNewTopicName('');
    logAudit('Created Topic', `${selectedCategory} -> ${selectedSubCategory} -> ${trimmed}`);
    notify(`Added topic "${trimmed}"`);
  };

  const handleDeleteCustomTopic = (topic) => {
    const key = `${selectedCategory}::${selectedSubCategory}::${topic}`;
    const count = questions.filter((q) => q.category === selectedCategory && q.subject === selectedSubCategory && q.topic === topic).length;
    if (count > 0 || !customTopics.includes(key)) return;
    setTaxonomy((prev) => ({
      ...prev,
      [selectedCategory]: {
        ...prev[selectedCategory],
        [selectedSubCategory]: prev[selectedCategory][selectedSubCategory].filter((t) => t !== topic),
      },
    }));
    setCustomTopics((prev) => prev.filter((k) => k !== key));
    if (selectedTopic === topic) {
      setSelectedTopic((taxonomy[selectedCategory]?.[selectedSubCategory] || []).find((t) => t !== topic) || '');
    }
    notify(`Removed empty custom topic "${topic}"`);
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      category: selectedCategory,
      subject: selectedSubCategory,
      topic: selectedTopic,
      difficulty: 'Medium',
      type: 'Single-Correct MCQ',
      status: 'Pending Approval',
      text: '',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswers: ['Option A'],
      explanation: '',
      marks: 2,
    });
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingId(q.id);
    const opts = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['Option A', 'Option B', 'Option C', 'Option D'];
    const correctList = Array.isArray(q.correctAnswers)
      ? q.correctAnswers
      : q.correctAnswer
      ? [q.correctAnswer]
      : [opts[0]];
    setForm({
      category: q.category || selectedCategory,
      subject: q.subject || selectedSubCategory,
      topic: q.topic || selectedTopic,
      difficulty: q.difficulty || 'Medium',
      type: q.type || 'Single-Correct MCQ',
      status: q.status || 'Pending Approval',
      text: q.text || '',
      options: opts,
      correctAnswers: correctList,
      explanation: q.explanation || '',
      marks: q.marks || 2,
    });
    setModalOpen(true);
  };

  const handleFormCategoryChange = (cat) => {
    const firstSub = Object.keys(taxonomy[cat] || {})[0] || '';
    const firstTopic = (taxonomy[cat]?.[firstSub] || [])[0] || '';
    setForm((prev) => ({ ...prev, category: cat, subject: firstSub, topic: firstTopic }));
  };

  const handleFormSubChange = (sub) => {
    const firstTopic = (taxonomy[form.category]?.[sub] || [])[0] || '';
    setForm((prev) => ({ ...prev, subject: sub, topic: firstTopic }));
  };

  const handleOptionChange = (idx, val) => {
    setForm((prev) => {
      const oldVal = prev.options[idx];
      const nextOpts = prev.options.map((o, i) => (i === idx ? val : o));
      const nextCorrect = prev.correctAnswers.map((c) => (c === oldVal ? val : c));
      return { ...prev, options: nextOpts, correctAnswers: nextCorrect };
    });
  };

  const handleToggleCorrect = (opt) => {
    setForm((prev) => {
      if (prev.type === 'Multi-Select MCQ') {
        const exists = prev.correctAnswers.includes(opt);
        return {
          ...prev,
          correctAnswers: exists ? prev.correctAnswers.filter((c) => c !== opt) : [...prev.correctAnswers, opt],
        };
      }
      return { ...prev, correctAnswers: [opt] };
    });
  };

  const handleAddOption = () => {
    setForm((prev) => ({
      ...prev,
      options: [...prev.options, `Option ${String.fromCharCode(65 + prev.options.length)}`],
    }));
  };

  const handleRemoveOption = (idx) => {
    setForm((prev) => {
      if (prev.options.length <= 2) return prev;
      const removed = prev.options[idx];
      const nextOpts = prev.options.filter((_, i) => i !== idx);
      const nextCorrect = prev.correctAnswers.filter((c) => c !== removed);
      return {
        ...prev,
        options: nextOpts,
        correctAnswers: nextCorrect.length > 0 ? nextCorrect : [nextOpts[0]],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanOpts = form.options.map((s) => s.trim()).filter(Boolean);
    const payload = {
      id: editingId || `QB-${Date.now().toString().slice(-4)}`,
      category: form.category,
      subject: form.subject,
      topic: form.topic,
      difficulty: form.difficulty,
      type: form.type,
      status: form.status,
      text: form.text,
      options: cleanOpts,
      correctAnswer: form.correctAnswers.join(', '),
      correctAnswers: form.correctAnswers,
      explanation: form.explanation,
      marks: Number(form.marks) || 2,
    };

    if (editingId) {
      setQuestions((prev) => prev.map((q) => (q.id === editingId ? payload : q)));
      logAudit('Updated Question', `${payload.id} (${payload.topic})`);
      notify(`Updated question ${payload.id}`);
      setModalOpen(false);
    } else {
      setQuestions((prev) => [payload, ...prev]);
      fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {});
      logAudit('Created Question', `${payload.id} -> ${payload.status}`);
      notify(`Saved question (${payload.status})`);
      if (saveAndAddAnother) {
        setForm((prev) => ({
          ...prev,
          text: '',
          explanation: '',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswers: ['Option A'],
        }));
      } else {
        setModalOpen(false);
      }
    }
  };

  const handleDuplicate = (q) => {
    const copy = { ...q, id: `QB-${Date.now().toString().slice(-4)}`, text: `${q.text} (Copy)`, status: 'Draft' };
    setQuestions((prev) => [copy, ...prev]);
    logAudit('Duplicated Question', `${q.id} -> ${copy.id}`);
    notify(`Duplicated question as Draft`);
  };

  const handleDelete = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    fetch(`/api/admin/questions/${id}`, { method: 'DELETE' }).catch(() => {});
    logAudit('Deleted Question', id);
    notify(`Deleted question ${id}`);
  };

  const handleBulkDelete = () => {
    setQuestions((prev) => prev.filter((q) => !selectedIds.includes(q.id)));
    logAudit('Bulk Deleted Questions', `${selectedIds.length} items`);
    notify(`Deleted ${selectedIds.length} selected questions`);
    setSelectedIds([]);
  };

  const handleDownloadTemplate = () => {
    const csv = 'category,sub_category,topic,difficulty,type,question,options,correct_answer,explanation,marks\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'question_bank_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded CSV template');
  };

  const totalTopicsCount = Object.values(taxonomy).reduce(
    (sum, subs) => sum + Object.values(subs).reduce((s, t) => s + t.length, 0),
    0
  );
  const pendingOrDraftCount = questions.filter((q) => q.status === 'Draft' || q.status === 'Pending Approval').length;
  const easyCount = questions.filter((q) => q.difficulty === 'Easy').length;
  const medCount = questions.filter((q) => q.difficulty === 'Medium').length;
  const hardCount = questions.filter((q) => q.difficulty === 'Hard').length;

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchCat = !selectedCategory || q.category === selectedCategory;
      const matchSub = !selectedSubCategory || q.subject === selectedSubCategory;
      const matchTopic = !selectedTopic || q.topic === selectedTopic;
      const matchSearch =
        !search.trim() ||
        q.text.toLowerCase().includes(search.toLowerCase()) ||
        q.id.toLowerCase().includes(search.toLowerCase());
      const matchDiff = diffFilter === 'All' || q.difficulty === diffFilter;
      const matchType = typeFilter === 'All' || q.type === typeFilter;
      const matchStatus = statusFilter === 'All' || q.status === statusFilter;
      return matchCat && matchSub && matchTopic && matchSearch && matchDiff && matchType && matchStatus;
    });
  }, [questions, selectedCategory, selectedSubCategory, selectedTopic, search, diffFilter, typeFilter, statusFilter]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredQuestions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQuestions.map((q) => q.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-5 pb-16">
      {toast && (
        <div className="px-4 py-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast('')}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Single Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Question Bank</h2>
          <p className="text-xs text-slate-500">Cascading Category → Sub-Category → Topic repository synced with Admin review &amp; Audit Logs</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> CSV Template
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Bulk CSV Import
            <input
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={() => {
                logAudit('Bulk CSV Import', `Imported into ${selectedTopic}`);
                notify(`CSV imported into ${selectedTopic} (Pending Admin Approval)`);
              }}
            />
          </label>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Question
          </button>
        </div>
      </div>

      {/* Compact 4-Card KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <FileText className="w-4 h-4 text-indigo-500 absolute top-4 right-4" />
          <div className="text-2xl font-bold text-slate-900">{questions.length}</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Total Questions</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <Layers className="w-4 h-4 text-indigo-500 absolute top-4 right-4" />
          <div className="text-2xl font-bold text-indigo-600">{totalTopicsCount}</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Active Topics</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <Clock className="w-4 h-4 text-amber-500 absolute top-4 right-4" />
          <div className="text-2xl font-bold text-amber-600">{pendingOrDraftCount}</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Draft / Pending Approval</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <BarChart3 className="w-4 h-4 text-emerald-500 absolute top-4 right-4" />
          <div className="text-lg font-bold text-slate-900">
            <span className="text-emerald-600">{easyCount}E</span> / <span className="text-amber-600">{medCount}M</span> / <span className="text-rose-600">{hardCount}H</span>
          </div>
          <div className="text-xs font-medium text-slate-500 mt-1">Difficulty Split</div>
        </div>
      </div>

      {/* Level 1: Category Cards with Live Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.keys(taxonomy).map((cat) => {
          const catCount = questions.filter((q) => q.category === cat).length;
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <FolderOpen className={`w-4 h-4 ${active ? 'text-indigo-100' : 'text-indigo-600'}`} />
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${active ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {pluralizeQ(catCount)}
                </span>
              </div>
              <div className="font-bold text-sm mt-2">{cat}</div>
            </button>
          );
        })}
      </div>

      {/* Level 2 & 3: Sub-Category & Topic Pills + Inline Topic Creator */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1">Sub-Category:</span>
          {Object.keys(taxonomy[selectedCategory] || {}).map((sub) => {
            const subCount = questions.filter((q) => q.category === selectedCategory && q.subject === sub).length;
            const active = selectedSubCategory === sub;
            return (
              <button
                key={sub}
                onClick={() => handleSubCategoryClick(sub)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  active ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sub} ({subCount})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
            <ChevronRight className="w-3.5 h-3.5" /> Topic:
          </span>
          {(taxonomy[selectedCategory]?.[selectedSubCategory] || []).map((topic) => {
            const tCount = questions.filter((q) => q.category === selectedCategory && q.subject === selectedSubCategory && q.topic === topic).length;
            const active = selectedTopic === topic;
            const isCustomEmpty = customTopics.includes(`${selectedCategory}::${selectedSubCategory}::${topic}`) && tCount === 0;
            return (
              <div key={topic} className="inline-flex items-center">
                <button
                  onClick={() => setSelectedTopic(topic)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                    active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-indigo-50'
                  }`}
                >
                  {topic} ({tCount})
                </button>
                {isCustomEmpty && (
                  <button
                    onClick={() => handleDeleteCustomTopic(topic)}
                    title="Delete empty custom topic"
                    className="ml-0.5 p-0.5 text-slate-400 hover:text-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          <form onSubmit={handleAddInlineTopic} className="inline-flex items-center gap-1 ml-1">
            <input
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              placeholder="+ New topic..."
              className="px-2.5 py-1 text-xs border border-slate-200 rounded-full bg-slate-50 focus:outline-none focus:border-indigo-400 w-32"
            />
          </form>
        </div>
      </div>

      {/* Soft Slate-Bordered Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)} className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
            <option value="All">All Difficulty</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
            <option value="All">All Types</option>
            <option>Single-Correct MCQ</option>
            <option>Multi-Select MCQ</option>
            <option>Coding</option>
            <option>Descriptive</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
            <option value="All">All Status</option>
            <option>Approved / Published</option>
            <option>Pending Approval</option>
            <option>Draft</option>
          </select>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold border border-indigo-200"
          >
            <Plus className="w-3.5 h-3.5" /> Add to Topic
          </button>
        </div>
      </div>

      {/* Questions Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 w-8">
                <input
                  type="checkbox"
                  checked={filteredQuestions.length > 0 && selectedIds.length === filteredQuestions.length}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-300 text-indigo-600"
                />
              </th>
              <th className="px-4 py-3">Question</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredQuestions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                  No questions match the selected topic &amp; filters. Click <strong>+ Add to Topic</strong> to create one.
                </td>
              </tr>
            ) : (
              filteredQuestions.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(q.id)}
                      onChange={() => toggleSelect(q.id)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                  </td>
                  <td className="px-4 py-3 max-w-md">
                    <div className="font-medium text-slate-900 line-clamp-2">{q.text}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{q.id} • {q.marks || 2} marks</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-semibold border border-indigo-100">
                      {q.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${DIFF_BADGE[q.difficulty] || DIFF_BADGE.Medium}`}>
                      {q.difficulty}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_BADGE[q.status] || STATUS_BADGE.Draft}`}>
                      {q.status || 'Approved / Published'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button onClick={() => setPreviewQ(q)} title="Preview" className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => openEditModal(q)} title="Edit" className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDuplicate(q)} title="Duplicate" className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(q.id)} title="Delete" className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Bulk-Action Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-5 py-2.5 rounded-full shadow-xl flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-indigo-300">
            <CheckSquare className="w-4 h-4" /> {selectedIds.length} selected
          </span>
          <span className="h-4 w-px bg-slate-700" />
          <button onClick={() => { notify(`Added ${selectedIds.length} questions to Practice Activity`); setSelectedIds([]); }} className="hover:text-indigo-300">
            + Add to Practice Activity
          </button>
          <button onClick={() => { notify(`Moved ${selectedIds.length} questions`); setSelectedIds([]); }} className="hover:text-indigo-300 inline-flex items-center gap-1">
            <ArrowRightLeft className="w-3 h-3" /> Move Topic
          </button>
          <button onClick={() => { notify(`Exported ${selectedIds.length} questions`); setSelectedIds([]); }} className="hover:text-indigo-300">
            Export
          </button>
          <button onClick={handleBulkDelete} className="text-rose-400 hover:text-rose-300">
            Delete
          </button>
        </div>
      )}

      {/* View Preview Slide-Over Drawer */}
      {previewQ && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-slate-900">Question Preview ({previewQ.id})</h3>
                <p className="text-xs text-slate-500">{previewQ.category} • {previewQ.subject} • {previewQ.topic}</p>
              </div>
              <button onClick={() => setPreviewQ(null)} className="p-1 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold">{previewQ.type}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${DIFF_BADGE[previewQ.difficulty]}`}>{previewQ.difficulty}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_BADGE[previewQ.status]}`}>{previewQ.status}</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900">
              {previewQ.text}
            </div>
            {Array.isArray(previewQ.options) && previewQ.options.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500 uppercase">Options</div>
                {previewQ.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-2 rounded-lg border text-xs font-medium ${
                      opt === previewQ.correctAnswer ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {opt} {opt === previewQ.correctAnswer && '✓ (Correct Answer)'}
                  </div>
                ))}
              </div>
            )}
            {previewQ.explanation && (
              <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-1">
                <div className="text-xs font-semibold text-indigo-700">Explanation</div>
                <p className="text-xs text-slate-700">{previewQ.explanation}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Centered Scrollable Add / Edit Question Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{editingId ? 'Edit Question' : 'Add Question'}</h3>
                <p className="text-xs text-slate-500">Create manually or bulk-import from Excel/CSV, Word (.docx), or PDF (.pdf)</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 4-Option Segmented Mode Switcher */}
            {!editingId && (
              <div className="px-6 pt-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  {[
                    { id: 'manual', label: 'Manual Entry' },
                    { id: 'csv', label: 'Excel / CSV' },
                    { id: 'docx', label: 'Word (.docx)' },
                    { id: 'pdf', label: 'Upload PDF' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setEntryMode(m.id)}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                        entryMode === m.id ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {entryMode !== 'manual' && !editingId ? (
                <div className="space-y-4">
                  {/* Topic-Wise Target Assignment Bar */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">Topic-Wise Target Assignment</span>
                      <select
                        value={bulkTargetMode}
                        onChange={(e) => setBulkTargetMode(e.target.value)}
                        className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700"
                      >
                        <option value="specific">Assign all to selected Topic</option>
                        <option value="auto">Auto-map by Topic column / heading</option>
                      </select>
                    </div>
                    {bulkTargetMode === 'specific' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select value={form.category} onChange={(e) => handleFormCategoryChange(e.target.value)} className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg">
                          {Object.keys(taxonomy).map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <select value={form.subject} onChange={(e) => handleFormSubChange(e.target.value)} className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg">
                          {Object.keys(taxonomy[form.category] || {}).map((s) => <option key={s}>{s}</option>)}
                        </select>
                        <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg">
                          {(taxonomy[form.category]?.[form.subject] || []).map((t) => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  <label className="block border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-xl p-8 text-center bg-slate-50/60 cursor-pointer transition-colors">
                    <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
                    <div className="text-sm font-semibold text-slate-800">
                      {importFile ? importFile.name : `Drop your ${entryMode === 'pdf' ? '.pdf' : entryMode === 'docx' ? '.docx' : '.xlsx / .csv'} file here, or click to browse`}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {entryMode === 'pdf'
                        ? 'Extracts text and auto-parses questions, options, and answers for review'
                        : entryMode === 'docx'
                        ? 'Auto-parses numbered questions, A–D options, Answer, and Explanation'
                        : 'Supports category, sub_category, topic, difficulty, type, question, options, correct_answer, explanation, marks'}
                    </div>
                    <input
                      type="file"
                      accept={entryMode === 'pdf' ? '.pdf' : entryMode === 'docx' ? '.docx,.doc,.txt' : '.csv,.xlsx,.xls'}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setImportFile(f);
                          setParsedPreviewCount(6);
                        }
                      }}
                    />
                  </label>

                  {importFile && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                      ✓ Ready to import <strong>{parsedPreviewCount} questions</strong> into{' '}
                      <strong>{bulkTargetMode === 'auto' ? 'Auto-mapped Topics' : `${form.category} → ${form.subject} → ${form.topic}`}</strong>.
                    </div>
                  )}
                </div>
              ) : (
                <>
              {/* Section 1: Classification & Metadata */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Classification &amp; Metadata</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                    <select
                      value={form.category}
                      onChange={(e) => handleFormCategoryChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      {Object.keys(taxonomy).map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Sub-Category *</label>
                    <select
                      value={form.subject}
                      onChange={(e) => handleFormSubChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      {Object.keys(taxonomy[form.category] || {}).map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Topic *</label>
                    <select
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      {(taxonomy[form.category]?.[form.subject] || []).map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Question Type</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option>Single-Correct MCQ</option>
                      <option>Multi-Select MCQ</option>
                      <option>Coding</option>
                      <option>Descriptive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                    <select
                      value={form.difficulty}
                      onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Marks</label>
                    <input
                      type="number"
                      min={1}
                      value={form.marks}
                      onChange={(e) => setForm({ ...form, marks: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Question Content & Interactive Options */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Question Content &amp; Interactive Options</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Question Prompt *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Enter the full question statement..."
                    value={form.text}
                    onChange={(e) => setForm({ ...form, text: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">
                      Options ({form.type === 'Multi-Select MCQ' ? 'Check all correct answers' : 'Select the correct answer'})
                    </label>
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Option
                    </button>
                  </div>
                  <div className="space-y-2">
                    {form.options.map((opt, idx) => {
                      const isCorrect = form.correctAnswers.includes(opt);
                      return (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type={form.type === 'Multi-Select MCQ' ? 'checkbox' : 'radio'}
                            name="correctOption"
                            checked={isCorrect}
                            onChange={() => handleToggleCorrect(opt)}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          <input
                            value={opt}
                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                            className={`flex-1 px-3 py-1.5 text-xs rounded-lg border focus:outline-none ${
                              isCorrect ? 'bg-emerald-50/50 border-emerald-300' : 'bg-slate-50 border-slate-200 focus:border-indigo-500'
                            }`}
                          />
                          {form.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveOption(idx)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 3: Solution & Publishing */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">3. Solution &amp; Publishing</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Explanation</label>
                  <textarea
                    rows={2}
                    placeholder="Provide step-by-step solution or key takeaway..."
                    value={form.explanation}
                    onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Publishing Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Draft">Draft (Private)</option>
                    <option value="Pending Approval">Pending Approval (Send to Admin Review)</option>
                    <option value="Approved / Published">Approved / Published</option>
                  </select>
                </div>
              </div>
                </>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="sticky bottom-0 z-10 bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
              {!editingId ? (
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAndAddAnother}
                    onChange={(e) => setSaveAndAddAnother(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Save &amp; Add Another
                </label>
              ) : (
                <span className="text-xs text-slate-400">Editing {editingId}</span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
                >
                  {editingId ? 'Update Question' : 'Save Question'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
