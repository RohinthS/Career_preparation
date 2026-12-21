import { useState } from 'react';
import { CheckCircle2, Upload, FileText, Send, ShieldCheck, ArrowRight, Eye, X } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export function StudentProgressPage() {
  const trend = [
    { week: 'W1', test: 65, practice: 60 },
    { week: 'W2', test: 70, practice: 68 },
    { week: 'W3', test: 74, practice: 75 },
    { week: 'W4', test: 79, practice: 82 },
  ];

  const milestones = [
    { title: 'Python Arrays & Strings Module', trainer: 'Dr. Kavita Rao', attendance: '95%', score: '88%', status: 'Completed' },
    { title: 'Aptitude & Quantitative Sprint', trainer: 'Anjali Deshmukh', attendance: '90%', score: '76%', status: 'Completed' },
    { title: 'React Hooks & State Lab', trainer: 'Rahul Mehta', attendance: '88%', score: 'In Progress', status: 'Active' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Overall Readiness Score', value: '78%' },
          { label: 'Attendance %', value: '92%' },
          { label: 'Total Credit Points', value: '210' },
          { label: 'Modules Completed', value: '8 / 10' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-2xl font-bold text-slate-900">{k.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Weekly Test &amp; Practice Score Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="week" />
              <YAxis domain={[40, 100]} unit="%" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="test" name="Test Score %" stroke="#0284c7" strokeWidth={2.5} />
              <Line type="monotone" dataKey="practice" name="Practice Score %" stroke="#10b981" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100"><h3 className="text-sm font-bold text-slate-900">Academic Milestones</h3></div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Module</th><th className="px-5 py-3">Trainer</th><th className="px-5 py-3">Attendance</th><th className="px-5 py-3">Score</th><th className="px-5 py-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {milestones.map((m, i) => (
              <tr key={i}><td className="px-5 py-3 font-semibold text-slate-900">{m.title}</td><td className="px-5 py-3 text-xs">{m.trainer}</td><td className="px-5 py-3 text-xs">{m.attendance}</td><td className="px-5 py-3 font-semibold">{m.score}</td><td className="px-5 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{m.status}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StudentSkillGapPage({ onNavigate }) {
  const data = [
    { skill: 'Aptitude', current: 74, benchmark: 75, status: 'Borderline', target: 'aptitude' },
    { skill: 'Technical', current: 82, benchmark: 75, status: 'Strong', target: 'technical' },
    { skill: 'Verbal', current: 58, benchmark: 70, status: 'Needs Focus', target: 'verbal' },
    { skill: 'HR / Mock', current: 78, benchmark: 70, status: 'Strong', target: 'hr-prep' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Skill Benchmark Comparison</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="skill" />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip />
              <Legend />
              <Bar dataKey="current" name="Your Score %" fill="#0284c7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="benchmark" name="Admin Benchmark %" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.map((d) => (
          <div key={d.skill} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
            <div>
              <div className="font-bold text-slate-900 text-sm">{d.skill}</div>
              <div className="text-xs text-slate-500">Current: {d.current}% • Target: {d.benchmark}%</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${d.status === 'Strong' ? 'bg-emerald-50 text-emerald-700' : d.status === 'Borderline' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`}>{d.status}</span>
              <button onClick={() => onNavigate(d.target)} className="p-1.5 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100" title="Practice"><ArrowRight className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentProfilePage({ student }) {
  const [form, setForm] = useState({
    name: student?.name || 'Aarav Sharma',
    email: student?.email || 'student@careerprep.edu',
    phone: '+91 98765 43210',
    college: 'B.Tech CSE (2026)',
    github: 'https://github.com/aaravsharma',
    linkedin: 'https://linkedin.com/in/aaravsharma',
    portfolio: 'https://aarav.dev',
  });
  const [toast, setToast] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState('Dr. Kavita Rao (Python • PY-2026-A)');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [trainerNote, setTrainerNote] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState({
    trainerName: 'Meera Iyer (Full Stack • FS-2026-A)',
    status: 'Approved',
    score: 88,
    strengths: 'Strong MERN projects with clear quantified impact.',
    suggestions: 'Add live deployment links for your capstone project.',
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setToast('Profile details saved!');
        setTimeout(() => setToast(''), 3000);
      }}
      className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl space-y-5 shadow-xs"
    >
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-slate-900">Profile Details</h3>
          <p className="text-xs text-slate-500">{student?.course || 'Full Stack & Python'} • FS-2026-A</p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" /> Verified by Admin
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div><label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
        <div><label className="block text-xs font-semibold text-slate-600 mb-1">Email</label><input readOnly value={form.email} className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-slate-500" /></div>
        <div><label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
        <div><label className="block text-xs font-semibold text-slate-600 mb-1">Degree / Batch</label><input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
        <div><label className="block text-xs font-semibold text-slate-600 mb-1">GitHub</label><input value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
        <div><label className="block text-xs font-semibold text-slate-600 mb-1">LinkedIn</label><input value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
      </div>
      <button type="submit" className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">Save Profile</button>
    </form>
  );
}

export function StudentResumePage() {
  const [versions, setVersions] = useState([
    { id: 'V-2', file: 'Aarav_Sharma_Resume_v2.pdf', date: '2026-12-12', status: 'Approved (88/100)' },
    { id: 'V-1', file: 'Aarav_Sharma_Resume_v1.pdf', date: '2026-12-05', status: 'Archived' },
  ]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState('Dr. Kavita Rao (Python • PY-2026-A)');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [trainerNote, setTrainerNote] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState({
    trainerName: 'Meera Iyer (Full Stack • FS-2026-A)',
    status: 'Approved',
    score: 88,
    strengths: 'Strong MERN projects with clear quantified impact.',
    suggestions: 'Add live deployment links for your capstone project.',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-sky-50 text-sky-600"><FileText className="w-6 h-6" /></div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">{versions[0].file}</h3>
            <p className="text-xs text-slate-500">Default for One-Click Job Applications • {versions[0].status}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold"><Eye className="w-3.5 h-3.5" /> Preview</button>
          <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload New Version
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setVersions((p) => [{ id: `V-${p.length + 1}`, file: f.name, date: new Date().toISOString().slice(0, 10), status: 'Pending Review' }, ...p]);
                  notify(`Uploaded ${f.name}`);
                }
              }}
            />
          </label>
          <button
            onClick={() => setReviewModalOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5" /> Request Trainer Review
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 shadow-xs">
        <h4 className="text-sm font-bold text-slate-900">Admin-Aligned Completeness Checklist</h4>
        {['Contact Info & GitHub Links', '2+ Quantified Technical Projects', 'Education & CGPA Updated', 'ATS Formatting Verified'].map((c) => (
          <div key={c} className="flex items-center gap-2 text-xs text-slate-700"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> {c}</div>
        ))}
      </div>

      {/* Trainer Feedback Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900">Trainer Review &amp; Feedback</h4>
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            reviewFeedback.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
            reviewFeedback.status === 'Revisions Requested' ? 'bg-rose-50 text-rose-700' :
            'bg-amber-50 text-amber-700'
          }`}>
            {reviewFeedback.status}
          </span>
        </div>
        <div className="text-xs text-slate-600">
          <strong>Assigned Trainer:</strong> {reviewFeedback.trainerName} • <strong>Score:</strong> {reviewFeedback.score}/100
        </div>
        {reviewFeedback.strengths && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-xs text-emerald-900">
            <strong>Strengths:</strong> {reviewFeedback.strengths}
          </div>
        )}
        {reviewFeedback.suggestions && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-100 text-xs text-amber-900">
            <strong>Trainer Suggestions:</strong> {reviewFeedback.suggestions}
          </div>
        )}
      </div>

      {/* Centered Request Trainer Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetch('/api/admin/resumes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  studentName: 'Aarav Sharma',
                  batch: 'PY-2026-A',
                  trainerId: selectedTrainer.includes('Kavita') ? 'TR-101' : selectedTrainer.includes('Meera') ? 'TR-102' : 'TR-103',
                  trainerName: selectedTrainer,
                  targetRole,
                  fileName: versions[0]?.file || 'Aarav_Sharma_Resume_v2.pdf',
                  version: versions[0]?.id || 'v2.0',
                  note: trainerNote,
                  status: 'Pending Review',
                  score: 0,
                }),
              }).catch(() => {});
              setReviewFeedback((prev) => ({ ...prev, trainerName: selectedTrainer, status: 'Pending Review' }));
              setReviewModalOpen(false);
              setTrainerNote('');
              notify(`Resume sent to ${selectedTrainer} for review!`);
            }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900">Request Trainer Resume Review</h3>
              <button type="button" onClick={() => setReviewModalOpen(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Trainer</label>
              <input readOnly value={selectedTrainer} className="w-full px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-medium" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role *</label>
              <input required value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g., Software Engineer" className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Resume File</label>
              <input readOnly value={versions[0]?.file || 'Aarav_Sharma_Resume_v2.pdf'} className="w-full px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Note for Trainer (Optional)</label>
              <textarea rows={3} value={trainerNote} onChange={(e) => setTrainerNote(e.target.value)} placeholder="e.g., Applying for Zoho Full Stack role, please check project metrics..." className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setReviewModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Send to Trainer</button>
            </div>
          </form>
        </div>
      )}

      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-slate-900">Resume Preview</h3><button onClick={() => setPreviewOpen(false)}><X className="w-5 h-5" /></button></div>
            <div className="p-10 bg-slate-50 rounded-xl border text-center">
              <FileText className="w-10 h-10 text-sky-600 mx-auto mb-2" />
              <div className="font-semibold text-sm">{versions[0].file}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
