import { useState } from 'react';
import { Play, Eye, Download, Calendar, List, Video, X, ShieldAlert } from 'lucide-react';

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

export function TakeTestsPage() {
  const [tab, setTab] = useState('All');
  const [preFlight, setPreFlight] = useState(null);
  const tests = [
    { id: 'T-1', title: 'DSA & Problem Solving - Mock 4', module: 'Arrays & Strings', window: 'Dec 18, 10:00 AM - 12:00 PM', duration: '60m', passMarks: 40, credits: 15, status: 'Live Now' },
    { id: 'T-2', title: 'Aptitude & Quantitative Sprint', module: 'Percentages', window: 'Dec 20, 02:00 PM - 04:00 PM', duration: '45m', passMarks: 20, credits: 10, status: 'Upcoming' },
    { id: 'T-3', title: 'React Hooks Module Qualifier', module: 'Hooks & State', window: 'Dec 14, 10:00 AM', duration: '45m', passMarks: 25, credits: 10, status: 'Missed' },
  ];
  const filtered = tests.filter((t) => tab === 'All' || t.status === tab);

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Assigned Tests', value: '6' }, { label: 'Upcoming', value: '2' }, { label: 'Due Today', value: '1' }, { label: 'Completed', value: '3' }]} />
      <div className="flex flex-wrap gap-1.5">
        {['All', 'Live Now', 'Upcoming', 'Missed'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Test Title</th><th className="px-4 py-3">Window</th><th className="px-4 py-3">Duration / Pass</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3"><div className="font-semibold text-slate-900">{t.title}</div><div className="text-xs text-slate-400">{t.module} • +{t.credits} credits</div></td>
                <td className="px-4 py-3 text-xs text-slate-600">{t.window}</td>
                <td className="px-4 py-3 text-xs">{t.duration} • Pass: {t.passMarks}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${t.status === 'Live Now' ? 'bg-emerald-50 text-emerald-700' : t.status === 'Upcoming' ? 'bg-sky-50 text-sky-700' : 'bg-rose-50 text-rose-700'}`}>{t.status}</span></td>
                <td className="px-4 py-3"><button onClick={() => setPreFlight(t)} className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold inline-flex items-center gap-1"><Play className="w-3.5 h-3.5" /> Start Test</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {preFlight && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center"><h3 className="font-bold text-slate-900 flex items-center gap-2"><ShieldAlert className="w-5 h-5 text-amber-500" /> Pre-Flight Instructions</h3><button onClick={() => setPreFlight(null)}><X className="w-4 h-4" /></button></div>
            <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-4 rounded-xl border">
              <div><strong>Test:</strong> {preFlight.title}</div>
              <div><strong>Duration:</strong> {preFlight.duration} (Auto-submits when timer ends)</div>
              <div><strong>Proctoring:</strong> Tab switching is monitored. Negative marking applies.</div>
            </div>
            <button onClick={() => { alert(`Launching ${preFlight.title}...`); setPreFlight(null); }} className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Launch Live Test</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function PracticeTestsPage() {
  const [tab, setTab] = useState('All');
  const drills = [
    { id: 'DR-1', title: 'Percentages Speed Drill', cat: 'Aptitude', count: 20, duration: '15m', lastScore: '85%' },
    { id: 'DR-2', title: 'Python Arrays & Slicing', cat: 'Technical', count: 15, duration: '20m', lastScore: '78%' },
    { id: 'DR-3', title: 'Sentence Correction Drill', cat: 'Verbal', count: 25, duration: '15m', lastScore: '82%' },
  ];
  const filtered = drills.filter((d) => tab === 'All' || d.cat === tab);

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Drills Completed', value: '14' }, { label: 'Avg. Practice Score', value: '81%' }, { label: 'Best Score', value: '95%' }, { label: 'Weekly Target', value: '4 / 5' }]} />
      <div className="flex flex-wrap gap-1.5">
        {['All', 'Aptitude', 'Technical', 'Verbal', 'Topic-Wise', 'Trainer Assigned'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{t}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((d) => (
          <div key={d.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="text-xs font-semibold text-sky-600">{d.cat}</div>
            <h3 className="font-bold text-slate-900 text-sm">{d.title}</h3>
            <div className="text-xs text-slate-500">{d.count} Questions • {d.duration} • Last: <strong>{d.lastScore}</strong></div>
            <button onClick={() => alert(`Starting ${d.title}...`)} className="w-full py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold">Start / Retake</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MockTestsPage() {
  const [analysis, setAnalysis] = useState(null);
  const mocks = [
    { id: 'MK-1', title: 'TCS Digital Pattern Full Mock', sections: 'Aptitude + Coding', duration: '120m', marks: 100, status: 'Available' },
    { id: 'MK-2', title: 'Infosys SP & DSE Simulator', sections: 'DSA + Reasoning', duration: '180m', marks: 150, status: 'Attempted', percentile: '88th' },
  ];

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Mocks Attempted', value: '4' }, { label: 'Avg. Mock Score', value: '76%' }, { label: 'Top Percentile', value: '88th' }, { label: 'Placement Ready', value: 'Yes' }]} />
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Mock Title</th><th className="px-4 py-3">Sections</th><th className="px-4 py-3">Duration / Marks</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {mocks.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">{m.title}</td>
                <td className="px-4 py-3 text-xs">{m.sections}</td>
                <td className="px-4 py-3 text-xs">{m.duration} • {m.marks} marks</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">{m.status}</span></td>
                <td className="px-4 py-3"><button onClick={() => setAnalysis(m)} className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">{m.status === 'Attempted' ? 'View Analysis' : 'Attempt Mock'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {analysis && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-slate-900">{analysis.title}</h3><button onClick={() => setAnalysis(null)}><X className="w-5 h-5" /></button></div>
            <div className="text-xs space-y-2 bg-slate-50 p-4 rounded-xl border">
              <div><strong>Sections:</strong> {analysis.sections}</div>
              <div><strong>Percentile:</strong> {analysis.percentile || 'Pending Attempt'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TestHistoryPage() {
  const [report, setReport] = useState(null);
  const history = [
    { id: 'H-1', title: 'Python Basics Assessment', type: 'Official Test', date: '2026-12-10', score: '85%', credits: '+15', result: 'Passed' },
    { id: 'H-2', title: 'Aptitude Sprint #3', type: 'Practice Test', date: '2026-12-05', score: '65%', credits: '+10', result: 'Passed' },
    { id: 'H-3', title: 'SQL Joins Qualifier', type: 'Official Test', date: '2026-11-28', score: '45%', credits: '+0', result: 'Failed' },
  ];

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Total Tests Taken', value: '18' }, { label: 'Overall Avg. Score', value: '78%' }, { label: 'Pass Rate', value: '83%' }, { label: 'Total Credits Earned', value: '210' }]} />
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Test</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Result</th><th className="px-4 py-3">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((h) => (
              <tr key={h.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">{h.title}</td>
                <td className="px-4 py-3 text-xs">{h.type}</td>
                <td className="px-4 py-3 text-xs">{h.date}</td>
                <td className="px-4 py-3 font-bold">{h.score}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${h.result === 'Passed' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{h.result}</span></td>
                <td className="px-4 py-3"><button onClick={() => setReport(h)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-semibold"><Eye className="w-3.5 h-3.5" /> View Report</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {report && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-slate-900">{report.title}</h3><button onClick={() => setReport(null)}><X className="w-5 h-5" /></button></div>
            <div className="text-xs space-y-2 bg-slate-50 p-4 rounded-xl border">
              <div><strong>Score:</strong> {report.score} ({report.result})</div>
              <div><strong>Credits Earned:</strong> {report.credits}</div>
              <div><strong>Trainer Remarks:</strong> Good accuracy; review edge cases.</div>
            </div>
            <button onClick={() => alert('Scorecard downloaded!')} className="w-full py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"><Download className="w-3.5 h-3.5" /> Download Scorecard</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function StudentMockInterviewsPage() {
  const [view, setView] = useState('list');
  const [feedbackModal, setFeedbackModal] = useState(null);
  const sessions = [
    { id: 'SMI-1', type: 'Technical', trainer: 'Dr. Kavita Rao', date: '2026-12-18', time: '10:30 AM', mode: 'Online', link: 'https://meet.careerprep.edu/smi-1', status: 'Scheduled' },
    { id: 'SMI-2', type: 'HR', trainer: 'Rahul Mehta', date: '2026-12-14', time: '02:00 PM', mode: 'Online', link: 'Completed', status: 'Feedback Ready', ratings: { tech: 4.5, comm: 4.4, ps: 4.2 }, notes: 'Great STAR examples!' },
  ];

  return (
    <div className="space-y-5">
      <KpiStrip items={[{ label: 'Upcoming Sessions', value: '1' }, { label: 'Completed', value: '1' }, { label: 'Pending Feedback', value: '0' }, { label: 'Avg. Readiness', value: '86%' }]} />
      <div className="flex justify-end">
        <div className="inline-flex rounded-lg bg-slate-200 p-0.5 text-xs">
          <button onClick={() => setView('list')} className={`px-3 py-1 rounded-md inline-flex items-center gap-1 ${view === 'list' ? 'bg-white font-semibold' : ''}`}><List className="w-3.5 h-3.5" /> List View</button>
          <button onClick={() => setView('calendar')} className={`px-3 py-1 rounded-md inline-flex items-center gap-1 ${view === 'calendar' ? 'bg-white font-semibold' : ''}`}><Calendar className="w-3.5 h-3.5" /> Calendar View</button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Type</th><th className="px-4 py-3">Panelist</th><th className="px-4 py-3">Date &amp; Time</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{s.type}</td>
                  <td className="px-4 py-3 text-xs">{s.trainer}</td>
                  <td className="px-4 py-3 text-xs">{s.date} • {s.time}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${s.status === 'Feedback Ready' ? 'bg-indigo-50 text-indigo-700' : 'bg-sky-50 text-sky-700'}`}>{s.status}</span></td>
                  <td className="px-4 py-3">
                    {s.status === 'Feedback Ready' ? (
                      <button onClick={() => setFeedbackModal(s)} className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold">View Feedback</button>
                    ) : (
                      <a href={s.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-sky-600 text-white text-xs font-semibold"><Video className="w-3.5 h-3.5" /> Join Call</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sessions.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <div className="text-xs font-bold text-sky-600">{s.date} • {s.time}</div>
              <div className="font-bold text-slate-900 mt-1">{s.type} Interview</div>
              <div className="text-xs text-slate-500">Panelist: {s.trainer}</div>
            </div>
          ))}
        </div>
      )}

      {feedbackModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3"><h3 className="font-bold text-slate-900">Interview Feedback</h3><button onClick={() => setFeedbackModal(null)}><X className="w-5 h-5" /></button></div>
            <div className="text-xs space-y-2 bg-slate-50 p-4 rounded-xl border">
              <div>Technical: <strong>{feedbackModal.ratings.tech}/5</strong></div>
              <div>Communication: <strong>{feedbackModal.ratings.comm}/5</strong></div>
              <div>Problem Solving: <strong>{feedbackModal.ratings.ps}/5</strong></div>
              <div className="pt-2 border-t"><strong>Notes:</strong> {feedbackModal.notes}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
