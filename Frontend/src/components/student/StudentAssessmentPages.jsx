import { useState, useEffect } from 'react';
import {
  Play, Clock, ShieldAlert, CheckCircle2, Lock, FileText, X, Award,
  Search, Pin, AlertTriangle, Calendar, Eye, Download
} from 'lucide-react';

/* 1. TAKE TESTS */
export function TakeTestsPage() {
  const [statusTab, setStatusTab] = useState('All');
  const [preFlight, setPreFlight] = useState(null);
  const [entryCode, setEntryCode] = useState('');
  const [toast, setToast] = useState('');
  const [activeExam, setActiveExam] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedReview, setMarkedReview] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [resultSummary, setResultSummary] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);

  const examQuestions = [
    { id: 1, text: 'Which React hook is used to perform side effects such as data fetching?', opts: ['useState', 'useEffect', 'useMemo', 'useRef'], ans: 'useEffect', marks: 5 },
    { id: 2, text: 'What is the output of typeof null in JavaScript?', opts: ['"null"', '"undefined"', '"object"', '"number"'], ans: '"object"', marks: 5 },
    { id: 3, text: 'Which array method returns a new array with elements that pass a test?', opts: ['forEach()', 'map()', 'filter()', 'reduce()'], ans: 'filter()', marks: 5 },
    { id: 4, text: 'In React, keys help identify which items have changed. Keys should be:', opts: ['Random on each render', 'Stable and unique', 'Always array index', 'Optional in lists'], ans: 'Stable and unique', marks: 5 },
  ];

  const handleSubmitExam = (auto = false) => {
    if (!activeExam) return;
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    let earnedMarks = 0;
    const totalMarks = examQuestions.reduce((s, q) => s + q.marks, 0);

    examQuestions.forEach((q) => {
      const chosen = answers[q.id];
      if (!chosen) {
        unattempted += 1;
      } else if (chosen === q.ans) {
        correct += 1;
        earnedMarks += q.marks;
      } else {
        incorrect += 1;
      }
    });

    const pct = Math.round((earnedMarks / totalMarks) * 100);
    const passed = earnedMarks >= (activeExam.passMarks || 10);
    const timeTakenSec = 300 - secondsLeft;
    const mins = Math.floor(timeTakenSec / 60);
    const secs = timeTakenSec % 60;

    const summary = {
      examTitle: activeExam.title,
      trainer: activeExam.trainer,
      earnedMarks,
      totalMarks,
      pct,
      passed,
      correct,
      incorrect,
      unattempted,
      timeTaken: `${mins}m ${secs}s`,
      credits: passed ? activeExam.credits : 0,
      autoSubmitted: auto,
    };

    // Sync submission to Trainer & Admin portals
    fetch('/api/admin/assessments/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        examId: activeExam.id,
        examTitle: activeExam.title,
        score: pct,
        earnedMarks,
        totalMarks,
        passed,
        submittedAt: new Date().toISOString(),
        tabSwitches: 0,
      }),
    }).catch(() => {});

    setCompletedIds((prev) => [...prev, activeExam.id]);
    setActiveExam(null);
    setResultSummary(summary);
  };

  useEffect(() => {
    if (!activeExam) return;
    if (secondsLeft <= 0) {
      handleSubmitExam(true);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [activeExam, secondsLeft]);

  if (activeExam) {
    const q = examQuestions[qIdx];
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secs = String(secondsLeft % 60).padStart(2, '0');

    return (
      <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col">
        {/* Top Exam Bar */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-sm">{activeExam.title}</h2>
            <p className="text-[11px] text-slate-300">Trainer: {activeExam.trainer} • Proctored Session</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`px-3 py-1 rounded-lg font-mono text-sm font-bold ${secondsLeft < 60 ? 'bg-rose-600' : 'bg-slate-800 text-emerald-400'}`}>
              ⏱ {mins}:{secs}
            </span>
            <button onClick={() => handleSubmitExam(false)} className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
              Submit Test
            </button>
          </div>
        </div>

        {/* Main Split: Question Panel + Palette */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-6xl w-full mx-auto">
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                <span>Question {qIdx + 1} of {examQuestions.length}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">{q.marks} Marks</span>
              </div>
              <p className="text-base font-bold text-slate-900">{q.text}</p>
              <div className="space-y-2.5">
                {q.opts.map((opt, idx) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold transition-colors ${
                        selected ? 'bg-sky-50 border-sky-500 text-sky-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100">
              <div className="flex gap-2">
                <button
                  onClick={() => setAnswers((prev) => { const n = { ...prev }; delete n[q.id]; return n; })}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </button>
                <button
                  onClick={() => setMarkedReview((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className={`px-3.5 py-2 rounded-lg border text-xs font-semibold ${
                    markedReview[q.id] ? 'bg-amber-50 border-amber-300 text-amber-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {markedReview[q.id] ? 'Marked for Review' : 'Mark for Review'}
                </button>
              </div>
              <button
                onClick={() => {
                  if (qIdx < examQuestions.length - 1) setQIdx(qIdx + 1);
                  else handleSubmitExam(false);
                }}
                className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
              >
                {qIdx < examQuestions.length - 1 ? 'Save & Next →' : 'Save & Submit'}
              </button>
            </div>
          </div>

          {/* Color-Coded Question Palette */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 h-fit">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Question Palette</h3>
            <div className="grid grid-cols-4 gap-2">
              {examQuestions.map((item, idx) => {
                const isAnswered = !!answers[item.id];
                const isReview = !!markedReview[item.id];
                const isCurrent = idx === qIdx;
                return (
                  <button
                    key={item.id}
                    onClick={() => setQIdx(idx)}
                    className={`h-9 rounded-lg text-xs font-bold border transition-all ${
                      isCurrent ? 'ring-2 ring-sky-500 ' : ''
                    }${
                      isReview
                        ? 'bg-amber-100 border-amber-300 text-amber-800'
                        : isAnswered
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-emerald-200 inline-block" /> Answered</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-amber-200 inline-block" /> Marked for Review</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-slate-200 inline-block" /> Unattempted</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (resultSummary) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{resultSummary.examTitle} — Result Summary</h2>
            <p className="text-xs text-slate-500">Synced with Trainer &amp; Admin Portals • Time Taken: {resultSummary.timeTaken}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${resultSummary.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
            {resultSummary.passed ? 'PASSED' : 'FAILED'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><div className="text-xl font-bold text-slate-900">{resultSummary.earnedMarks}/{resultSummary.totalMarks}</div><div className="text-[11px] text-slate-500">Marks</div></div>
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200"><div className="text-xl font-bold text-sky-700">{resultSummary.pct}%</div><div className="text-[11px] text-sky-700">Percentage</div></div>
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200"><div className="text-xl font-bold text-emerald-700">+{resultSummary.credits}</div><div className="text-[11px] text-emerald-700">Credits Earned</div></div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><div className="text-sm font-bold text-slate-800">{resultSummary.correct}C / {resultSummary.incorrect}W / {resultSummary.unattempted}U</div><div className="text-[11px] text-slate-500">Breakdown</div></div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          Detailed answer key is locked until all batch students complete the exam window.
        </div>

        <button onClick={() => setResultSummary(null)} className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold">
          Return to Assessments Dashboard
        </button>
      </div>
    );
  }

  const liveExam = {
    id: 'T-1',
    title: 'React & JavaScript Module Qualifier',
    trainer: 'Karthik Rao',
    duration: '60 mins',
    passMarks: 25,
    credits: 15,
    rules: 'Webcam & Tab-switch proctoring enabled • Fullscreen required',
    requiresCode: true,
    inProgress: false,
  };

  const otherTests = [
    { id: 'T-2', title: 'Aptitude & Quantitative Sprint', trainer: 'Meera Iyer', status: 'Upcoming', countdown: 'Starts in 1d 4h', duration: '45 mins', credits: 10 },
    { id: 'T-3', title: 'Python & Data Structures Test', trainer: 'Karthik Rao', status: 'Upcoming', countdown: 'Starts in 3d 2h', duration: '60 mins', credits: 15 },
    { id: 'T-4', title: 'SQL Basics Checkpoint', trainer: 'Arjun Nair', status: 'Missed', window: 'Closed Dec 15, 6:00 PM', duration: '30 mins', credits: 5 },
  ];

  const filtered = statusTab === 'All' ? otherTests : otherTests.filter((t) => t.status === statusTab);

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Live Spotlight Banner */}
      {(statusTab === 'All' || statusTab === 'Live Now') && (
        <div className="rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-700 p-5 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" /> LIVE NOW
            </div>
            <h2 className="text-lg font-bold">{liveExam.title}</h2>
            <p className="text-xs text-sky-100">Trainer: {liveExam.trainer} • {liveExam.duration} • +{liveExam.credits} Credits</p>
            <p className="text-[11px] text-sky-200 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> {liveExam.rules}</p>
          </div>
          <button
            onClick={() => { setPreFlight(liveExam); setEntryCode(''); }}
            className="px-5 py-2.5 rounded-xl bg-white text-sky-700 hover:bg-sky-50 text-xs font-bold shadow-xs inline-flex items-center gap-1.5"
          >
            <Play className="w-4 h-4" /> {liveExam.inProgress ? 'Resume Test' : 'Start Test'}
          </button>
        </div>
      )}

      {/* Slim Status Strip */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
        {[
          { label: 'All', count: 4 },
          { label: 'Live Now', count: 1 },
          { label: 'Upcoming', count: 2 },
          { label: 'Missed', count: 1 },
        ].map((s) => (
          <button
            key={s.label}
            onClick={() => setStatusTab(s.label)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
              statusTab === s.label ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s.label}
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusTab === s.label ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'}`}>{s.count}</span>
          </button>
        ))}
      </div>

      {/* Status-Grouped Cards */}
      {statusTab !== 'Live Now' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((t) => (
            <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${t.status === 'Upcoming' ? 'bg-sky-50 text-sky-700' : 'bg-rose-50 text-rose-700'}`}>
                    {t.status}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm mt-1.5">{t.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Trainer: {t.trainer} • {t.duration} • +{t.credits} Credits</p>
                </div>
                <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> {t.countdown || t.window}
                </span>
              </div>
              {t.status === 'Missed' ? (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-rose-600">Window Closed</span>
                  <button
                    onClick={() => setToast(`Re-attempt request sent to ${t.trainer} for ${t.title}`)}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold"
                  >
                    Request Re-attempt
                  </button>
                </div>
              ) : (
                <div className="text-xs text-slate-500 pt-1">Unlocks automatically when the scheduled window begins.</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pre-Test Instructions Modal */}
      {preFlight && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900">Pre-Test Instructions</h3>
              <button onClick={() => setPreFlight(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="text-xs text-slate-600 space-y-2">
              <p><strong>Exam:</strong> {preFlight.title}</p>
              <p><strong>Duration:</strong> {preFlight.duration} • <strong>Passing Marks:</strong> {preFlight.passMarks}</p>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                {preFlight.rules}
              </div>
              {preFlight.requiresCode && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Optional Entry Code</label>
                  <input value={entryCode} onChange={(e) => setEntryCode(e.target.value)} placeholder="Enter trainer code (if provided)..." className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs" />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setPreFlight(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">Cancel</button>
              <button onClick={() => { setActiveExam(preFlight); setPreFlight(null); setQIdx(0); setAnswers({}); setMarkedReview({}); setSecondsLeft(300); }} className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">
                Begin Exam Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 5. MOCK INTERVIEWS */
export function StudentMockInterviewsPage() {
  const [tab, setTab] = useState('All');
  const [feedback, setFeedback] = useState(null);

  const sessions = [
    { id: 'MI-1', type: 'Technical', panelist: 'Karthik Rao', date: 'Dec 21, 2026', slot: '04:00 PM', mode: 'Online', status: 'Scheduled', score: null, notes: '' },
    { id: 'MI-2', type: 'HR', panelist: 'Meera Iyer', date: 'Dec 15, 2026', slot: '11:00 AM', mode: 'Online', status: 'Feedback Ready', score: '84%', notes: 'Clear STAR structure; work on concise self-introduction.' },
  ];

  const filtered = tab === 'All' ? sessions : sessions.filter((s) => s.status === tab);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {['All', 'Scheduled', 'Feedback Ready'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-sky-600">{s.type} • {s.mode}</div>
              <div className="font-bold text-slate-900 text-sm">{s.panelist} — {s.date} at {s.slot}</div>
            </div>
            {s.status === 'Feedback Ready' ? (
              <button onClick={() => setFeedback(s)} className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">View Feedback ({s.score})</button>
            ) : (
              <span className="px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold">{s.status}</span>
            )}
          </div>
        ))}
      </div>
      {feedback && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-slate-900">Mock Interview Feedback</h3><button onClick={() => setFeedback(null)}><X className="w-5 h-5" /></button></div>
            <div className="text-sm font-bold text-emerald-600">Readiness Score: {feedback.score}</div>
            <p className="text-xs text-slate-700">{feedback.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* 2. PRACTICE TESTS */
export function PracticeTestsPage() {
  const [cat, setCat] = useState('All');
  const [toast, setToast] = useState('');
  const [activeDrill, setActiveDrill] = useState(null);
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const drillQs = [
    { id: 1, text: 'If a number is increased by 25% and then decreased by 20%, what is the net change?', opts: ['0%', '5% increase', '5% decrease', '10% increase'], ans: '0%', exp: '1.25 × 0.80 = 1.00 (0% net change).' },
    { id: 2, text: 'Which hook is best for memoizing an expensive calculation in React?', opts: ['useEffect', 'useMemo', 'useRef', 'useState'], ans: 'useMemo', exp: 'useMemo caches the computed value until dependencies change.' },
    { id: 3, text: 'Choose the grammatically correct sentence:', opts: ['Neither of them are ready.', 'Neither of them is ready.', 'Neither of them were ready.', 'Neither of them be ready.'], ans: 'Neither of them is ready.', exp: '"Neither" is singular and takes the singular verb "is".' },
  ];

  const submitDrill = () => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    drillQs.forEach((q) => {
      if (!answers[q.id]) unattempted += 1;
      else if (answers[q.id] === q.ans) correct += 1;
      else incorrect += 1;
    });
    const pct = Math.round((correct / drillQs.length) * 100);
    fetch('/api/admin/assessments/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId: activeDrill.id, examTitle: activeDrill.title, score: pct, type: 'Practice Drill', submittedAt: new Date().toISOString() }),
    }).catch(() => {});
    setResult({ title: activeDrill.title, correct, incorrect, unattempted, total: drillQs.length, pct, timeTaken: '2m 15s' });
    setActiveDrill(null);
  };

  if (activeDrill) {
    const q = drillQs[qIdx];
    const chosen = answers[q.id];
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-slate-900">{activeDrill.title}</h3>
            <p className="text-xs text-slate-500">Question {qIdx + 1} of {drillQs.length}</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
              <input type="checkbox" checked={instantFeedback} onChange={(e) => setInstantFeedback(e.target.checked)} className="rounded text-sky-600" />
              Instant Feedback
            </label>
            <button onClick={submitDrill} className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Submit Drill</button>
          </div>
        </div>

        <p className="text-sm font-bold text-slate-900">{q.text}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {q.opts.map((o) => (
            <button
              key={o}
              onClick={() => setAnswers((p) => ({ ...p, [q.id]: o }))}
              className={`text-left px-4 py-2.5 rounded-xl border text-xs font-semibold ${
                chosen === o ? 'bg-sky-50 border-sky-500 text-sky-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {o}
            </button>
          ))}
        </div>

        {instantFeedback && chosen && (
          <div className={`p-3 rounded-xl text-xs ${chosen === q.ans ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
            <strong>{chosen === q.ans ? 'Correct!' : `Incorrect (Answer: ${q.ans}).`}</strong> {q.exp}
          </div>
        )}

        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <button onClick={() => setAnswers((p) => { const n = { ...p }; delete n[q.id]; return n; })} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600">Clear</button>
          <div className="flex gap-1.5">
            {drillQs.map((item, idx) => (
              <button key={item.id} onClick={() => setQIdx(idx)} className={`w-7 h-7 rounded-md text-xs font-bold ${idx === qIdx ? 'bg-sky-600 text-white' : answers[item.id] ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>{idx + 1}</button>
            ))}
          </div>
          <button onClick={() => (qIdx < drillQs.length - 1 ? setQIdx(qIdx + 1) : submitDrill())} className="px-4 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">
            {qIdx < drillQs.length - 1 ? 'Save & Next →' : 'Finish Drill'}
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs max-w-xl mx-auto space-y-4">
        <h3 className="text-lg font-bold text-slate-900">{result.title} — Drill Summary</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200"><div className="text-xl font-bold text-sky-700">{result.pct}%</div><div className="text-[11px] text-sky-700">Score</div></div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200"><div className="text-sm font-bold text-emerald-700">{result.correct}C / {result.incorrect}W / {result.unattempted}U</div><div className="text-[11px] text-emerald-700">Breakdown</div></div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><div className="text-sm font-bold text-slate-800">{result.timeTaken}</div><div className="text-[11px] text-slate-500">Time Taken</div></div>
        </div>
        <button onClick={() => setResult(null)} className="w-full py-2 rounded-xl bg-sky-600 text-white text-xs font-bold">Back to Practice Tests</button>
      </div>
    );
  }

  const mandatoryDrills = [
    { id: 'MD-1', title: 'Arrays & Two Pointers Mandatory Drill', due: 'Due Dec 21', attempts: '1 / 3 attempts', scoreVisible: 'Score Released', lastScore: '82%' },
    { id: 'MD-2', title: 'SQL Joins & Subqueries Practice', due: 'Due Dec 23', attempts: '0 / 2 attempts', scoreVisible: 'Auto-Graded', lastScore: 'Not Attempted' },
  ];

  const selfPaced = [
    { id: 'SP-1', title: 'Percentages Speed Drill', cat: 'Aptitude', qs: 20, duration: '15m', best: '88%' },
    { id: 'SP-2', title: 'React Hooks & State Quiz', cat: 'Technical', qs: 15, duration: '15m', best: '84%' },
    { id: 'SP-3', title: 'Sentence Correction Drill', cat: 'Verbal', qs: 25, duration: '15m', best: '80%' },
  ];

  const filtered = cat === 'All' ? selfPaced : selfPaced.filter((d) => d.cat === cat);

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Compact Weekly Goal Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-600">Weekly Practice Goal</div>
          <div className="text-sm font-bold text-slate-900 mt-0.5">4 / 5 Drills Completed This Week</div>
        </div>
        <div className="flex-1 max-w-md flex items-center gap-3">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-sky-600 rounded-full" style={{ width: '80%' }} />
          </div>
          <span className="text-xs font-bold text-sky-700">80%</span>
        </div>
      </div>

      {/* Pinned Mandatory Trainer-Assigned Drills */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Pin className="w-3.5 h-3.5 text-amber-500" /> Mandatory Trainer-Assigned Drills
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mandatoryDrills.map((d) => (
            <div key={d.id} className="bg-amber-50/40 rounded-xl border border-amber-200 p-4 shadow-xs space-y-2.5">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-slate-900 text-sm">{d.title}</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">{d.due}</span>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">{d.attempts}</span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-sky-700">{d.scoreVisible}</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">Last: {d.lastScore}</span>
              </div>
              <button onClick={() => { setActiveDrill(d); setQIdx(0); setAnswers({}); }} className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">
                Start / Retake Drill
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Self-Paced Unlimited Drills */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Unlimited Self-Paced Drills</span>
          <div className="flex gap-1.5">
            {['All', 'Aptitude', 'Technical', 'Verbal'].map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`px-3 py-1 rounded-lg text-xs font-semibold ${cat === c ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{c}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div>
                <span className="text-[11px] font-semibold text-sky-600">{s.cat}</span>
                <h4 className="font-bold text-slate-900 text-sm mt-0.5">{s.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{s.qs} Qs • {s.duration} • Best: {s.best}</p>
              </div>
              <button onClick={() => { setActiveDrill(s); setQIdx(0); setAnswers({}); }} className="w-full py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold">
                Practice Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 3. MOCK TESTS */
export function MockTestsPage() {
  const [tab, setTab] = useState('Available / Locked');
  const [toast, setToast] = useState('');

  const available = [
    { id: 'MK-1', title: 'TCS Digital Pattern Full Mock', sections: 'Aptitude + Coding', duration: '120m', marks: 100, unlocked: true, unlockInfo: 'Unlocked Now' },
    { id: 'MK-2', title: 'Zoho Corp Campus Drive Mock', sections: 'C/Java + Problem Solving', duration: '90m', marks: 100, unlocked: false, unlockInfo: 'Unlocks Dec 24, 10:00 AM' },
  ];

  const attempted = [
    { id: 'MK-3', title: 'Infosys SP & DSE Pattern Mock', date: 'Dec 14, 2026', score: '78 / 100', released: true },
    { id: 'MK-4', title: 'Full Stack Placement Qualifier #1', date: 'Dec 18, 2026', score: 'Pending', released: false },
  ];

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Left-Right Placement Readiness Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Company-Style Mock Tests</h2>
          <p className="text-xs text-slate-500">Full-length placement simulators synced with Admin unlock schedules</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500">Placement Readiness</div>
            <div className="text-lg font-bold text-emerald-600">84% (Top 18%)</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['Available / Locked', 'Attempted'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
        ))}
      </div>

      {tab === 'Available / Locked' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {available.map((m) => (
            <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{m.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{m.sections} • {m.duration} • {m.marks} Marks</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${m.unlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                  {m.unlockInfo}
                </span>
              </div>
              <button
                disabled={!m.unlocked}
                onClick={() => setToast(`Launched ${m.title}`)}
                className={`w-full py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  m.unlocked ? 'bg-sky-600 hover:bg-sky-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {m.unlocked ? <><Play className="w-3.5 h-3.5" /> Attempt Mock</> : <><Lock className="w-3.5 h-3.5" /> Locked Until Schedule</>}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {attempted.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{a.title}</h4>
                <p className="text-xs text-slate-500">Attempted: {a.date} • Score: <strong>{a.score}</strong></p>
              </div>
              {a.released ? (
                <button onClick={() => setToast(`Opened sectional analysis for ${a.title}`)} className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">
                  View Analysis
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                  Pending Trainer Release
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 4. TEST HISTORY */
export function TestHistoryPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [report, setReport] = useState(null);

  const records = [
    { id: 'H-1', title: 'React & JS Module Test', batch: 'FS-2026-A', trainer: 'Karthik Rao', submittedAt: '2026-12-16 04:15 PM', score: '84%', status: 'Passed', flags: 0, remarks: 'Strong understanding of hooks and state management.' },
    { id: 'H-2', title: 'Aptitude Sprint #3', batch: 'FS-2026-A', trainer: 'Meera Iyer', submittedAt: '2026-12-12 11:30 AM', score: '68%', status: 'Passed', flags: 1, remarks: '1 tab-switch warning logged; good accuracy overall.' },
    { id: 'H-3', title: 'System Design Qualifier', batch: 'FS-2026-A', trainer: 'Karthik Rao', submittedAt: '2026-12-18 05:45 PM', score: '—', status: 'Pending Review', flags: 0, remarks: 'Awaiting manual rubric grading by trainer.' },
  ];

  const filtered = records.filter((r) => {
    if (statusFilter !== 'All' && r.status !== statusFilter) return false;
    if (search.trim() && !r.title.toLowerCase().includes(search.toLowerCase()) && !r.trainer.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Compact Inline KPI Strip */}
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-3.5 shadow-xs flex flex-wrap items-center justify-between gap-4 text-xs">
        <div><span className="text-slate-500">Total Taken:</span> <strong className="text-slate-900">14</strong></div>
        <div><span className="text-slate-500">Avg. Score:</span> <strong className="text-sky-600">79%</strong></div>
        <div><span className="text-slate-500">Pass Rate:</span> <strong className="text-emerald-600">92%</strong></div>
        <div><span className="text-slate-500">Credits Earned:</span> <strong className="text-indigo-600">+120</strong></div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by test or trainer..." className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700">
          <option value="All">All Statuses</option>
          <option>Passed</option>
          <option>Pending Review</option>
          <option>Failed</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Assessment</th>
              <th className="px-4 py-3">Batch / Trainer</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Score &amp; Flags</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900 text-xs">{r.title}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{r.batch} • {r.trainer}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{r.submittedAt}</td>
                <td className="px-4 py-3 text-xs">
                  <span className="font-bold text-slate-800">{r.score}</span>
                  {r.flags > 0 && (
                    <span className="ml-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-semibold">
                      <AlertTriangle className="w-3 h-3" /> {r.flags} flag
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    r.status === 'Passed' ? 'bg-emerald-50 text-emerald-700' : r.status === 'Pending Review' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setReport(r)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-semibold">
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Slide-Over Report Drawer */}
      {report && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-slate-900">{report.title}</h3>
                <p className="text-xs text-slate-500">{report.batch} • {report.trainer}</p>
              </div>
              <button onClick={() => setReport(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><div className="text-slate-500">Score</div><div className="text-base font-bold text-slate-900">{report.score}</div></div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><div className="text-slate-500">Proctoring Flags</div><div className="text-base font-bold text-amber-600">{report.flags}</div></div>
            </div>
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-900">
              <strong>Trainer Remarks:</strong> {report.remarks}
            </div>
            <button onClick={() => setReport(null)} className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Download Scorecard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
