import { useEffect, useState } from 'react';
import {
  Award,
  ClipboardCheck,
  TrendingUp,
  Briefcase,
  LogOut,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Menu,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import StudentSidebar, { STUDENT_SIDEBAR_SECTIONS } from './StudentSidebar';
import StudentCourseCatalog from './StudentCourseCatalog';
import StudentJobsPortal from './StudentJobsPortal';
import {
  AptitudePage,
  TechnicalPrepPage,
  HrPrepPage,
  VerbalPage,
  SavedQuestionsPage,
} from './student/StudentLearningPages';
import {
  TakeTestsPage,
  PracticeTestsPage,
  MockTestsPage,
  TestHistoryPage,
  StudentMockInterviewsPage,
} from './student/StudentAssessmentPages';
import {
  StudentProgressPage,
  StudentSkillGapPage,
  StudentProfilePage,
  StudentResumePage,
} from './student/StudentPerformanceAndProfilePages';

export default function StudentDashboard({ student, onLogout }) {
  const [activeItem, setActiveItem] = useState('dashboard');
  const [data, setData] = useState(null);
  const [savedQuestions, setSavedQuestions] = useState([
    { id: 'SQ-1', text: 'If price increases by 20% and decreases by 20%, net change?', source: 'Aptitude & Reasoning', diff: 'Easy', mastered: false },
    { id: 'SQ-2', text: 'SQL Joins, Indexing & Normalization', source: 'Technical Prep', diff: 'Hard', mastered: false },
  ]);

  const handleBookmark = (item) => {
    setSavedQuestions((prev) => (prev.some((q) => q.id === item.id) ? prev : [{ ...item, mastered: false }, ...prev]));
  };
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [applyToast, setApplyToast] = useState('');

  useEffect(() => {
    fetch('/api/student/dashboard')
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(() => {});
    fetch('/api/admin/jobs')
      .then((res) => res.json())
      .then((list) => setJobs(list))
      .catch(() => {});
  }, []);

  const handleApplyJob = async (job) => {
    await fetch('/api/admin/jobs/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: job.id,
        student: student?.name || 'Aarav Sharma',
        course: student?.course || 'Full Stack',
        resumeFileName: `${(student?.name || 'Aarav_Sharma').replace(/\s+/g, '_')}_Resume.pdf`,
      }),
    });
    setAppliedJobIds((prev) => [...prev, job.id]);
    setApplyToast(`Applied to ${job.company} (${job.role})! Application & Resume sent to Admin.`);
    setTimeout(() => setApplyToast(''), 4000);
  };

  const activeLabel =
    STUDENT_SIDEBAR_SECTIONS.flatMap((s) => s.items).find((i) => i.id === activeItem)?.label ||
    'Dashboard';

  const kpis = [
    { label: 'Overall Preparation', sub: 'Combined skill progress', value: `${data?.kpis?.overallPreparation ?? 72}%`, icon: TrendingUp, accent: 'bg-sky-50 text-sky-600' },
    { label: 'Tests Completed', sub: 'Assessment history', value: data?.kpis?.testsCompleted ?? 18, icon: ClipboardCheck, accent: 'bg-indigo-50 text-indigo-600' },
    { label: 'Average Score', sub: 'Across completed tests', value: `${data?.kpis?.averageScore ?? 78}%`, icon: Award, accent: 'bg-emerald-50 text-emerald-600' },
    { label: 'Applied Jobs', sub: 'Applications submitted', value: data?.kpis?.appliedJobs ?? 5, icon: Briefcase, accent: 'bg-amber-50 text-amber-600' },
  ];

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <StudentSidebar activeItem={activeItem} onSelect={setActiveItem} onLogout={onLogout} isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileNavOpen(true)} className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">{activeLabel}</h1>
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                Welcome, {student?.name || 'Aarav Sharma'} • {student?.course || 'Full Stack & Python'}
              </p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 shrink-0 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </header>

        <main className="p-4 sm:p-6 space-y-6 max-w-[1600px] w-full mx-auto">
          {activeItem === 'dashboard' ? (
            <>
              {/* B. Student KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {kpis.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                      <span className={`inline-flex p-2 rounded-lg mb-3 ${card.accent}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                      <div className="text-xs font-semibold text-slate-700 mt-0.5">{card.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{card.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* C. Preparation Progress Cards */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-semibold text-slate-900 mb-4">Preparation Progress</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(data?.preparationProgress || []).map((item) => (
                    <div key={item.skill} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                        <span>{item.skill}</span>
                        <span className="text-sky-600">{item.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-600 rounded-full"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* D. Student Graphs and Charts (6 charts) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* 1. Preparation progress (Radar) */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">1. Preparation progress</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={data?.radarSkills || []}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                        <Radar name="Skill %" dataKey="score" stroke="#0284c7" fill="#0ea5e9" fillOpacity={0.35} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Test performance over time */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">2. Test performance over time</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data?.testPerformanceOverTime || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="test" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v) => `${v}%`} />
                        <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2.5} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 3. Subject-wise average score */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">3. Subject-wise average score</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data?.subjectAverageScores || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v) => `${v}%`} />
                        <Bar dataKey="score" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 4. Question practice statistics */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">4. Question practice statistics</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data?.questionPracticeStats || []}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={3}
                        >
                          {(data?.questionPracticeStats || []).map((e) => (
                            <Cell key={e.name} fill={e.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 5. Learning activity */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">5. Learning activity (Weekly)</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data?.learningActivity || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="sessions" name="Practice Sessions" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="tests" name="Completed Tests" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 6. Topic-wise skill gap */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-900">6. Topic-wise skill gap</h3>
                    <button
                      onClick={() => setActiveItem('skill-gap')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                    >
                      Practice weak topics <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data?.topicSkillGap || []} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                        <YAxis type="category" dataKey="topic" width={100} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v) => `${v}%`} />
                        <Bar dataKey="score" name="Current Score" fill="#f59e0b" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* E. Other Important Sections */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {/* Upcoming assessments */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100">
                    <h3 className="text-sm font-semibold text-slate-900">Upcoming assessments</h3>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Test</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(data?.upcomingAssessments || []).map((a, i) => (
                        <tr key={i}>
                          <td className="px-5 py-3 font-medium text-slate-900">{a.test}</td>
                          <td className="px-5 py-3 text-slate-600">{a.date}</td>
                          <td className="px-5 py-3">
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700">
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Recent test results */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100">
                    <h3 className="text-sm font-semibold text-slate-900">Recent test results</h3>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Test</th>
                        <th className="px-5 py-3">Score</th>
                        <th className="px-5 py-3">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(data?.recentTestResults || []).map((r, i) => (
                        <tr key={i}>
                          <td className="px-5 py-3 font-medium text-slate-900">{r.test}</td>
                          <td className="px-5 py-3 font-semibold">{r.score}</td>
                          <td className="px-5 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                r.result === 'Passed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : r.result === 'Completed'
                                    ? 'bg-sky-50 text-sky-700'
                                    : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {r.result}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Placement readiness card */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Placement Readiness
                      </h3>
                      <p className="text-xs text-slate-500">Transparent score based on configured criteria</p>
                    </div>
                    <span className="text-2xl font-bold text-emerald-600">
                      {data?.placementReadiness?.overall ?? 75}%
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {(data?.placementReadiness?.criteria || []).map((c) => (
                      <div key={c.label}>
                        <div className="flex justify-between text-xs text-slate-700 mb-1">
                          <span>{c.label}</span>
                          <span className="font-semibold">{c.score}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${c.score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended activities */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">Recommended activities</h3>
                  <ul className="space-y-2.5">
                    {(data?.recommendedActivities || []).map((act, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm text-slate-700 p-2.5 rounded-lg bg-slate-50">
                        <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Placement updates */}
                <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Placement updates (Live Job Opportunities)</h3>
                    {applyToast && <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">{applyToast}</span>}
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Company</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Eligibility</th>
                        <th className="px-5 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {jobs.map((p) => {
                        const isApplied = appliedJobIds.includes(p.id);
                        return (
                          <tr key={p.id}>
                            <td className="px-5 py-3 font-medium text-slate-900">{p.company}</td>
                            <td className="px-5 py-3 text-slate-600">{p.role}</td>
                            <td className="px-5 py-3 text-slate-600">{p.eligibility || 'Eligible'}</td>
                            <td className="px-5 py-3">
                              {isApplied ? (
                                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">Applied</span>
                              ) : (
                                <button
                                  onClick={() => handleApplyJob(p)}
                                  className="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
                                >
                                  Apply &amp; Submit Resume
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : activeItem === 'aptitude' ? (
            <AptitudePage onBookmark={handleBookmark} />
          ) : activeItem === 'technical' ? (
            <TechnicalPrepPage onBookmark={handleBookmark} />
          ) : activeItem === 'hr-prep' ? (
            <HrPrepPage />
          ) : activeItem === 'verbal' ? (
            <VerbalPage onBookmark={handleBookmark} />
          ) : activeItem === 'saved-questions' ? (
            <SavedQuestionsPage
              saved={savedQuestions}
              onRemove={(id) => setSavedQuestions((p) => p.filter((q) => q.id !== id))}
              onToggleMastered={(id) => setSavedQuestions((p) => p.map((q) => (q.id === id ? { ...q, mastered: !q.mastered } : q)))}
            />
          ) : activeItem === 'take-tests' ? (
            <TakeTestsPage />
          ) : activeItem === 'practice-tests' ? (
            <PracticeTestsPage />
          ) : activeItem === 'mock-tests' ? (
            <MockTestsPage />
          ) : activeItem === 'test-history' ? (
            <TestHistoryPage />
          ) : activeItem === 'mock-interviews' ? (
            <StudentMockInterviewsPage />
          ) : activeItem === 'my-progress' ? (
            <StudentProgressPage />
          ) : activeItem === 'skill-gap' ? (
            <StudentSkillGapPage onNavigate={setActiveItem} />
          ) : activeItem === 'my-profile' ? (
            <StudentProfilePage student={student} />
          ) : activeItem === 'my-resume' ? (
            <StudentResumePage />
          ) : ['job-opportunities', 'all-jobs', 'eligible-jobs', 'saved-jobs', 'my-applications'].includes(activeItem) ? (
            <StudentJobsPortal
              student={student}
              initialTab={
                activeItem === 'eligible-jobs'
                  ? 'eligible'
                  : activeItem === 'saved-jobs'
                    ? 'saved'
                    : activeItem === 'my-applications'
                      ? 'applied'
                      : 'all'
              }
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <h2 className="text-base font-semibold text-slate-900">{activeLabel}</h2>
              <p className="text-sm text-slate-500 mt-1">
                Student module view for <span className="font-medium text-slate-700">{activeLabel}</span>.
                Return to <button onClick={() => setActiveItem('dashboard')} className="text-sky-600 font-medium hover:underline">Dashboard</button>.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
