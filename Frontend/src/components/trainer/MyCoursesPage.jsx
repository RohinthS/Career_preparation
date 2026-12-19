import { useState, useMemo } from 'react';
import {
  Plus, Search, CheckCircle2, Clock, BookOpen, X, Play, Users, Calendar,
  LayoutGrid, List, ChevronDown, ChevronRight, FileText, ClipboardCheck,
  TrendingUp, Layers, Award, AlertCircle, StickyNote, Sparkles, Circle
} from 'lucide-react';

const STATUS_CYCLE = ['Not Started', 'In Progress', 'Completed'];

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'Not Started': 'bg-slate-100 text-slate-600 border-slate-200',
};

function enrichCourse(course, idx) {
  const metaPresets = [
    {
      students: 68,
      nextClass: 'Today, 4:00 PM',
      status: 'On Track',
      upNext: 'Graphs, BFS/DFS & Shortest Paths',
      batchProgress: { 'PY-2026-A': 82, 'PY-2026-B': 74 },
    },
    {
      students: 54,
      nextClass: 'Tomorrow, 10:30 AM',
      status: 'On Track',
      upNext: 'REST APIs, JWT Auth & Middleware',
      batchProgress: { 'FS-2026-A': 71, 'FS-2026-B': 65 },
    },
    {
      students: 42,
      nextClass: 'Thu, 2:00 PM',
      status: 'Behind Schedule',
      upNext: 'SQL Joins, Indexing & Query Plans',
      batchProgress: { 'DS-2026-A': 58 },
    },
  ];
  const preset = metaPresets[idx % metaPresets.length];
  const modules = (course.modules || []).map((m, mIdx) => ({
    ...m,
    subtopics: m.subtopics || [
      { id: `${m.id}-st1`, title: `${m.title} — Core Concepts & Syntax`, status: mIdx === 0 ? 'Completed' : 'In Progress' },
      { id: `${m.id}-st2`, title: `${m.title} — Guided Problem Solving`, status: mIdx === 0 ? 'Completed' : 'Not Started' },
      { id: `${m.id}-st3`, title: `${m.title} — Timed Practice & Edge Cases`, status: 'Not Started' },
    ],
  }));

  const batchProgress = {};
  (course.batches || []).forEach((b, bIdx) => {
    batchProgress[b] = preset.batchProgress[b] ?? Math.max(45, 84 - bIdx * 9 - idx * 6);
  });

  return {
    ...course,
    students: course.students || preset.students,
    nextClass: course.nextClass || preset.nextClass,
    pacingStatus: course.status || preset.status,
    upNext: course.upNext || (modules[1]?.title || preset.upNext),
    batchProgress,
    modules,
  };
}

export default function MyCoursesPage({ courses = [], batches = [], batchModuleCompletion = {}, selectedBatch = 'All', onToggleModule }) {
  const [tab, setTab] = useState('Assigned Courses');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('progress-desc');
  const [viewMode, setViewMode] = useState('card');
  const [activeBatchFilter, setActiveBatchFilter] = useState(null);

  const [syllabusCourse, setSyllabusCourse] = useState(null);
  const [drawerBatch, setDrawerBatch] = useState('');
  const [expandedModules, setExpandedModules] = useState({});
  const [subtopicStatus, setSubtopicStatus] = useState({});
  const [sessionNotes, setSessionNotes] = useState({});

  const [shareOpen, setShareOpen] = useState(false);
  const [sharedMaterials, setSharedMaterials] = useState([
    { id: 'SM-1', title: 'Arrays & Two Pointers Notes.pdf', batch: 'PY-2026-A', topic: 'Python Arrays & Strings', date: '2026-12-16' },
    { id: 'SM-2', title: 'React Hooks & State Patterns.pdf', batch: 'FS-2026-A', topic: 'Frontend Architecture', date: '2026-12-15' },
  ]);
  const [newMat, setNewMat] = useState({ title: '', batch: batches[0] || 'PY-2026-A', topic: '' });
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const enrichedCourses = useMemo(() => courses.map(enrichCourse), [courses]);

  const filteredCourses = useMemo(() => {
    return enrichedCourses
      .filter((c) => {
        const matchesSearch =
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.id.toLowerCase().includes(search.toLowerCase()) ||
          c.upNext.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'All' || c.pacingStatus === statusFilter;
        const matchesBatch =
          (selectedBatch === 'All' || c.batches.includes(selectedBatch)) &&
          (!activeBatchFilter || c.batches.includes(activeBatchFilter));
        return matchesSearch && matchesStatus && matchesBatch;
      })
      .sort((a, b) => {
        const avgA = Object.values(a.batchProgress).reduce((s, v) => s + v, 0) / Math.max(1, Object.values(a.batchProgress).length);
        const avgB = Object.values(b.batchProgress).reduce((s, v) => s + v, 0) / Math.max(1, Object.values(b.batchProgress).length);
        if (sortBy === 'progress-desc') return avgB - avgA;
        if (sortBy === 'progress-asc') return avgA - avgB;
        if (sortBy === 'students-desc') return b.students - a.students;
        return a.name.localeCompare(b.name);
      });
  }, [enrichedCourses, search, statusFilter, sortBy, selectedBatch, activeBatchFilter]);

  const totalTopics = enrichedCourses.reduce((a, c) => a + (c.modules?.length || 0), 0);

  const openSyllabusDrawer = (course, preferredBatch) => {
    const firstBatch = preferredBatch || (selectedBatch !== 'All' && course.batches.includes(selectedBatch) ? selectedBatch : course.batches[0]);
    setSyllabusCourse(course);
    setDrawerBatch(firstBatch || '');
    const initialExpanded = {};
    (course.modules || []).forEach((m, i) => {
      initialExpanded[m.id] = i === 0;
    });
    setExpandedModules(initialExpanded);
  };

  const getSubtopicStatus = (batchId, subtopic) => {
    const key = `${batchId}::${subtopic.id}`;
    return subtopicStatus[key] || subtopic.status || 'Not Started';
  };

  const cycleSubtopicStatus = (batchId, subtopic) => {
    const current = getSubtopicStatus(batchId, subtopic);
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length];
    setSubtopicStatus((prev) => ({ ...prev, [`${batchId}::${subtopic.id}`]: next }));
    notify(`Updated "${subtopic.title}" to ${next} for ${batchId}`);
  };

  const getCourseProgress = (course) => {
    const vals = Object.values(course.batchProgress);
    const pct = Math.round(vals.reduce((s, v) => s + v, 0) / Math.max(1, vals.length));
    const total = course.modules.length || 1;
    const completed = Math.round((pct / 100) * total);
    return { pct, completed, total };
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast('')} className="text-emerald-600 hover:text-emerald-800"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['Assigned Courses', 'Subjects', 'Topics & Subtopics', 'My Shared Materials'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            setNewMat({ title: '', batch: selectedBatch !== 'All' ? selectedBatch : (batches[0] || 'PY-2026-A'), topic: '' });
            setShareOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" /> Share Resource
        </button>
      </div>

      {/* 4-Card KPI Strip with corner icons and trend sublabels */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center absolute top-3.5 right-3.5">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{courses.length}</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Assigned Courses</div>
          <div className="text-[11px] font-semibold text-emerald-600 mt-1.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Active across {batches.length} batches
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center absolute top-3.5 right-3.5">
            <Layers className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-indigo-600">{totalTopics}</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Total Modules / Topics</div>
          <div className="text-[11px] font-semibold text-indigo-600 mt-1.5">Synced with Student Learning</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center absolute top-3.5 right-3.5">
            <Award className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">78%</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Avg. Syllabus Completion</div>
          <div className="text-[11px] font-semibold text-emerald-600 mt-1.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +6% vs last week
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center absolute top-3.5 right-3.5">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-amber-600">2</div>
          <div className="text-xs font-medium text-slate-500 mt-0.5">Pending Topics This Week</div>
          <div className="text-[11px] font-semibold text-amber-600 mt-1.5">Due before Friday review</div>
        </div>
      </div>

      {/* Search + Right-Aligned Status, Sort & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, codes, or upcoming topics..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          {activeBatchFilter && (
            <button
              onClick={() => setActiveBatchFilter(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
            >
              Batch: {activeBatchFilter} <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Status</option>
            <option value="On Track">On Track</option>
            <option value="Behind Schedule">Behind Schedule</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-emerald-500"
          >
            <option value="progress-desc">Sort: Highest Progress</option>
            <option value="progress-asc">Sort: Lowest Progress</option>
            <option value="students-desc">Sort: Most Students</option>
            <option value="name-asc">Sort: Course Name</option>
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              onClick={() => setViewMode('card')}
              title="Card View"
              className={`p-1.5 rounded-md ${viewMode === 'card' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              title="List View"
              className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {tab === 'My Shared Materials' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sharedMaterials.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" /> {m.title}
                  </td>
                  <td className="px-4 py-3 text-xs"><span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">{m.batch}</span></td>
                  <td className="px-4 py-3 text-xs text-slate-600">{m.topic}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{m.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Batches</th>
                <th className="px-4 py-3">Students &amp; Next Class</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCourses.map((c) => {
                const { pct, completed, total } = getCourseProgress(c);
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-500">{c.id} • Up Next: {c.upNext}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.batches.map((b) => (
                          <button
                            key={b}
                            onClick={() => setActiveBatchFilter(activeBatchFilter === b ? null : b)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                              activeBatchFilter === b ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-emerald-50'
                            }`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{c.students} Enrolled</div>
                      <div className="text-slate-500">{c.nextClass}</div>
                    </td>
                    <td className="px-4 py-3 w-48">
                      <div className="text-xs font-semibold text-slate-700 mb-1">{pct}% • {completed}/{total} Topics</div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.pacingStatus === 'Behind Schedule' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {c.pacingStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openSyllabusDrawer(c)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        View Syllabus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((c) => {
            const { pct, completed, total } = getCourseProgress(c);
            return (
              <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3.5 hover:border-emerald-200 transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> {c.id} • 12 Weeks
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mt-0.5">{c.name}</h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                    c.pacingStatus === 'Behind Schedule' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {c.pacingStatus}
                  </span>
                </div>

                {/* Clickable Batch Pills + Enrolled & Next Class */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {c.batches.map((b) => (
                      <button
                        key={b}
                        onClick={() => setActiveBatchFilter(activeBatchFilter === b ? null : b)}
                        className={`px-2.5 py-0.5 rounded-full font-semibold border transition-colors ${
                          activeBatchFilter === b
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-slate-400" /> {c.students}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {c.nextClass}</span>
                  </div>
                </div>

                {/* Exact Labeled Progress Bar + Per-Batch Breakdown */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{pct}% • {completed}/{total} Topics</span>
                    {c.batches.length > 1 && (
                      <span className="text-[11px] text-slate-500">
                        {c.batches.map((b) => `${b}: ${c.batchProgress[b]}%`).join(' | ')}
                      </span>
                    )}
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {/* Up Next Preview */}
                <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-600 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate"><strong className="text-slate-800">Up Next:</strong> {c.upNext}</span>
                </div>

                {/* Primary CTA + Secondary Quick-Action Icons */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    onClick={() => openSyllabusDrawer(c)}
                    className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    View Syllabus &amp; Mark Completion
                  </button>
                  <button
                    onClick={() => {
                      setNewMat({ title: '', batch: c.batches[0] || 'PY-2026-A', topic: c.upNext });
                      setShareOpen(true);
                    }}
                    title="Share Resource"
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => notify(`Opened Practice Test builder for ${c.name}`)}
                    title="Create Practice Test"
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => notify(`Opened Attendance sheet for ${c.batches[0] || c.name}`)}
                    title="Mark Attendance"
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Right-Side Slide-Over Syllabus & Completion Drawer */}
      {syllabusCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl flex flex-col">
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{syllabusCourse.name} — Syllabus</h3>
                <p className="text-xs text-slate-500">Select batch, toggle topic/subtopic status, and add session notes</p>
              </div>
              <button onClick={() => setSyllabusCourse(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Batch Selector */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">Active Batch:</span>
              <div className="flex flex-wrap gap-1.5">
                {syllabusCourse.batches.map((b) => (
                  <button
                    key={b}
                    onClick={() => setDrawerBatch(b)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      drawerBatch === b ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {b} ({syllabusCourse.batchProgress[b]}%)
                  </button>
                ))}
              </div>
            </div>

            {/* Module -> Topic -> Subtopic Accordion Checklist */}
            <div className="p-6 space-y-3 flex-1">
              {syllabusCourse.modules.map((mod, mIdx) => {
                const isExpanded = !!expandedModules[mod.id];
                const isModDone = !!batchModuleCompletion?.[drawerBatch]?.[mod.id];
                const noteKey = `${drawerBatch}::${mod.id}`;
                return (
                  <div key={mod.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <div className="p-4 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
                      <button
                        onClick={() => setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                        className="flex items-center gap-2 text-left font-semibold text-sm text-slate-900"
                      >
                        {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                        <span>Module {mIdx + 1}: {mod.title}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setNewMat({ title: '', batch: drawerBatch, topic: mod.title });
                            setShareOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:text-emerald-700"
                        >
                          <Plus className="w-3 h-3" /> Resource
                        </button>
                        <button
                          onClick={() => notify(`Launched practice quiz for ${mod.title} (${drawerBatch})`)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-50 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Play className="w-3 h-3" /> Quiz
                        </button>
                        <button
                          onClick={() => {
                            if (onToggleModule) onToggleModule(drawerBatch, mod.id);
                            notify(`${mod.title} marked ${isModDone ? 'In Progress' : 'Completed'} for ${drawerBatch}`);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                            isModDone ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isModDone ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3 text-amber-500" />}
                          {isModDone ? 'Completed' : 'Mark Complete'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-4 space-y-3 border-t border-slate-100">
                        <div className="space-y-2">
                          {mod.subtopics.map((st) => {
                            const status = getSubtopicStatus(drawerBatch, st);
                            return (
                              <div key={st.id} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100">
                                <span className="text-xs font-medium text-slate-800 flex items-center gap-2">
                                  {status === 'Completed' ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  ) : status === 'In Progress' ? (
                                    <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                  ) : (
                                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                  )}
                                  {st.title}
                                </span>
                                <button
                                  onClick={() => cycleSubtopicStatus(drawerBatch, st)}
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${STATUS_STYLES[status]}`}
                                >
                                  {status}
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        {/* Inline Session Notes */}
                        <div className="pt-1">
                          <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-1">
                            <StickyNote className="w-3 h-3" /> Session Notes ({drawerBatch})
                          </label>
                          <textarea
                            rows={2}
                            value={sessionNotes[noteKey] || ''}
                            onChange={(e) => setSessionNotes((prev) => ({ ...prev, [noteKey]: e.target.value }))}
                            placeholder="Add class recap, homework, or blockers for this module..."
                            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Share Resource Modal */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSharedMaterials((p) => [{ id: `SM-${Date.now()}`, ...newMat, date: new Date().toISOString().slice(0, 10) }, ...p]);
              setShareOpen(false);
              notify(`Shared "${newMat.title}" with ${newMat.batch}`);
              setNewMat({ ...newMat, title: '' });
            }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-3"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Share Resource with Batch</h3>
              <button type="button" onClick={() => setShareOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Resource Title / File Name *</label>
              <input required placeholder="e.g., Dynamic Programming Cheat Sheet.pdf" value={newMat.title} onChange={(e) => setNewMat({ ...newMat, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Batch</label>
              <input placeholder="e.g., PY-2026-A" value={newMat.batch} onChange={(e) => setNewMat({ ...newMat, batch: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Topic</label>
              <input placeholder="e.g., Graphs & Trees" value={newMat.topic} onChange={(e) => setNewMat({ ...newMat, topic: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShareOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Share Resource</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
