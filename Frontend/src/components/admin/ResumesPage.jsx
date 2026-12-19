import { useEffect, useState } from 'react';
import { Eye, Download, Sparkles, Check, AlertCircle, X, FileText } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import AdminTableShell from './AdminTableShell';

const RUBRIC_FIELDS = [
  { key: 'summary', label: 'Profile Summary', max: 10 },
  { key: 'skills', label: 'Technical Skills', max: 20 },
  { key: 'projects', label: 'Projects', max: 20 },
  { key: 'education', label: 'Education Details', max: 10 },
  { key: 'experience', label: 'Internship / Experience', max: 10 },
  { key: 'formatting', label: 'Formatting & Structure', max: 15 },
  { key: 'grammar', label: 'Grammar & Spelling', max: 10 },
  { key: 'contact', label: 'Contact Information', max: 5 },
];

export default function ResumesPage() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [reviewing, setReviewing] = useState(null);
  const [aiNotes, setAiNotes] = useState('');
  const [feedback, setFeedback] = useState('');
  const [toast, setToast] = useState('');
  const [scores, setScores] = useState({
    summary: 8,
    skills: 16,
    projects: 15,
    education: 9,
    experience: 7,
    formatting: 12,
    grammar: 8,
    contact: 5,
  });

  const load = () => {
    setLoading(true);
    fetch('/api/admin/resumes')
      .then((r) => r.json())
      .then(setResumes)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const totalScore = Object.values(scores).reduce((a, b) => a + Number(b || 0), 0);

  const openReview = (r) => {
    setReviewing(r);
    setFeedback(r.feedback || '');
    setAiNotes('');
  };

  const submitDecision = async (status) => {
    await fetch(`/api/admin/resumes/${reviewing.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, atsScore: totalScore, feedback }),
    });
    notify(`Resume for ${reviewing.student} marked as ${status} (${totalScore}/100)`);
    setReviewing(null);
    load();
  };

  const filtered = resumes.filter(
    (r) =>
      (tab === 'All' || r.status === tab) &&
      (courseFilter === 'All' || r.course === courseFilter)
  );

  const analyticsData = [
    { course: 'Full Stack', avgScore: 88 },
    { course: 'Data Analytics', avgScore: 74 },
    { course: 'Python', avgScore: 59 },
  ];

  return (
    <div className="space-y-6">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Pending', 'Approved', 'Needs Improvement', 'Rejected'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t === 'All' ? 'All Resumes' : t}
          </button>
        ))}
      </div>

      <AdminTableShell
        title="Resume Management"
        subtitle="Review student resumes, run AI analysis, score on a 100-mark rubric, and track placement readiness."
        loading={loading}
        rows={filtered}
        kpis={[
          { label: 'Resumes Submitted', value: resumes.length },
          { label: 'Pending Reviews', value: resumes.filter((r) => r.status === 'Pending').length },
          { label: 'Approved Resumes', value: resumes.filter((r) => r.status === 'Approved').length },
          { label: 'Needs Improvement', value: resumes.filter((r) => r.status === 'Needs Improvement').length },
        ]}
        filters={
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Courses</option>
            <option value="Full Stack">Full Stack</option>
            <option value="Python">Python</option>
            <option value="Data Analytics">Data Analytics</option>
          </select>
        }
        columns={[
          { key: 'student', label: 'Student', sortable: true, render: (r) => <div><div className="font-semibold text-slate-900">{r.student}</div><div className="text-xs text-slate-400">{r.studentId || r.id} • {r.email}</div></div> },
          { key: 'course', label: 'Course / Batch', render: (r) => <div><div>{r.course}</div><div className="text-xs text-slate-400">{r.batch || '—'}</div></div> },
          { key: 'trainer', label: 'Assigned Trainer', render: (r) => r.trainer || 'Dr. Kavita Rao' },
          { key: 'fileName', label: 'Resume File', render: (r) => <span className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium"><FileText className="w-3.5 h-3.5" /> {r.fileName}</span> },
          { key: 'submittedAt', label: 'Submitted' },
          { key: 'atsScore', label: 'Score', sortable: true, render: (r) => <span className="font-bold text-indigo-600">{r.atsScore}/100</span> },
          { key: 'status', label: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : r.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`}>{r.status}</span> },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1">
                <button onClick={() => openReview(r)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold">
                  <Eye className="w-3.5 h-3.5" /> Review
                </button>
                <button onClick={() => notify(`Downloading ${r.fileName}`)} title="Download" className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Download className="w-3.5 h-3.5" /></button>
              </div>
            ),
          },
        ]}
      />

      {/* Resume Analytics */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Resume Analytics (Course-wise Average Score)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analyticsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="course" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="avgScore" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-Column Review Workspace Modal */}
      {reviewing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto">
            <div className="bg-slate-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="text-base font-bold">Resume Review Workspace — {reviewing.student}</h3>
                <p className="text-xs text-slate-400">{reviewing.course} • {reviewing.fileName} • Versions: {(reviewing.versions || ['v1']).join(', ')}</p>
              </div>
              <button onClick={() => setReviewing(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: PDF Preview & AI Analysis */}
              <div className="space-y-4">
                <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 h-72 flex flex-col items-center justify-center text-center">
                  <FileText className="w-10 h-10 text-indigo-600 mb-2" />
                  <div className="font-semibold text-sm text-slate-900">{reviewing.fileName}</div>
                  <div className="text-xs text-slate-500 mt-1">PDF Resume Preview</div>
                </div>
                <button
                  type="button"
                  onClick={() => setAiNotes('AI Analysis: Quantify project impact with metrics, add GitHub portfolio link, and highlight SQL/Python keywords.')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold"
                >
                  <Sparkles className="w-4 h-4" /> Run AI Resume Analysis
                </button>
                {aiNotes && <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-900">{aiNotes}</div>}
              </div>

              {/* Right: 100-Mark Rubric & Feedback */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">Evaluation Rubric</h4>
                  <span className="text-lg font-bold text-indigo-600">{totalScore} / 100</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {RUBRIC_FIELDS.map((f) => (
                    <div key={f.key}>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">{f.label} (/{f.max})</label>
                      <input
                        type="number"
                        min="0"
                        max={f.max}
                        value={scores[f.key]}
                        onChange={(e) => setScores({ ...scores, [f.key]: Math.min(f.max, Math.max(0, Number(e.target.value))) })}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Strengths, Weaknesses &amp; Feedback</label>
                  <textarea rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Enter detailed feedback..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button onClick={() => submitDecision('Rejected')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold"><X className="w-3.5 h-3.5" /> Reject</button>
                  <button onClick={() => submitDecision('Needs Improvement')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold"><AlertCircle className="w-3.5 h-3.5" /> Request Revision</button>
                  <button onClick={() => submitDecision('Approved')} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"><Check className="w-3.5 h-3.5" /> Approve Resume</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
