import { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Plus,
  Settings,
  Search,
  Megaphone,
  FileCheck,
  CalendarClock,
  AlertTriangle,
  X,
  ArrowRight,
} from 'lucide-react';

const INITIAL_TRAINER_NOTIFS = [
  { id: 'TN-1', group: 'Today', category: 'Submissions', title: 'Priya Nair submitted OOP Assignment', summary: 'Submitted 2 hours before deadline • Ready for grading.', time: '15m ago', unread: true, actionLabel: 'Review Submission', targetPage: 'practice-activities' },
  { id: 'TN-2', group: 'Today', category: 'Mock Interviews', title: 'Upcoming Mock Interview: Priya Nair at 12:00 PM', summary: 'Technical + HR round • PY-2026-B', time: '40m ago', unread: true, actionLabel: 'Join Mock', targetPage: 'mock-schedule' },
  { id: 'TN-3', group: 'Today', category: 'Admin Updates', title: 'Admin published TCS Digital Placement Drive', summary: 'Ensure PY-2026-A & FS-2026-A complete Module 2 assessments.', time: '2h ago', unread: true, actionLabel: 'View Assessments', targetPage: 'assessments' },
  { id: 'TN-4', group: 'Yesterday', category: 'Attendance / At-Risk', title: 'At-Risk Alert: Rohan Verma below 50% average', summary: 'Scored 45% in React Hooks Lab and 71% attendance.', time: 'Yesterday', unread: false, actionLabel: 'View Student', targetPage: 'my-students' },
  { id: 'TN-5', group: 'Earlier', category: 'System', title: 'Module 2 unlocked for PY-2026-A', summary: 'Assessment automatically enabled for 22 students.', time: '2d ago', unread: false, actionLabel: 'View', targetPage: 'assessments' },
];

export default function TrainerNotificationsPage({ onNavigate }) {
  const [items, setItems] = useState(INITIAL_TRAINER_NOTIFS);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [noticeText, setNoticeText] = useState('');
  const [noticeBatch, setNoticeBatch] = useState('PY-2026-A');
  const [toast, setToast] = useState('');

  const unreadCount = items.filter((i) => i.unread).length;

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const getIcon = (cat) => {
    if (cat === 'Admin Updates') return <Megaphone className="w-4 h-4 text-purple-600" />;
    if (cat === 'Submissions') return <FileCheck className="w-4 h-4 text-sky-600" />;
    if (cat === 'Mock Interviews') return <CalendarClock className="w-4 h-4 text-amber-600" />;
    if (cat === 'Attendance / At-Risk') return <AlertTriangle className="w-4 h-4 text-rose-600" />;
    return <Bell className="w-4 h-4 text-emerald-600" />;
  };

  const filtered = items.filter((i) => {
    if (tab === 'Unread' && !i.unread) return false;
    if (!['All', 'Unread'].includes(tab) && i.category !== tab) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return i.title.toLowerCase().includes(q) || i.summary.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-5 max-w-4xl">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      {/* Top Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-emerald-600" />
          <span className="font-bold text-slate-900 text-sm">Trainer Notifications</span>
          {unreadCount > 0 && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">{unreadCount} unread</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setNoticeOpen(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Send Batch Notice
          </button>
          <button onClick={() => setItems((p) => p.map((i) => ({ ...i, unread: false })))} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700">
            <CheckCheck className="w-3.5 h-3.5" /> Mark All Read
          </button>
          <button onClick={() => setPrefsOpen(true)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Unread', 'Admin Updates', 'Submissions', 'Mock Interviews', 'Attendance / At-Risk', 'System'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === t ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-56">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg" />
        </div>
      </div>

      {/* Chronological Feed */}
      <div className="space-y-5">
        {['Today', 'Yesterday', 'Earlier'].map((grp) => {
          const list = filtered.filter((i) => i.group === grp);
          if (list.length === 0) return null;
          return (
            <div key={grp} className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 sticky top-16 bg-slate-50 py-1">{grp}</div>
              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
                {list.map((item) => (
                  <div key={item.id} className={`p-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 ${item.unread ? 'border-l-4 border-l-emerald-600 bg-emerald-50/20' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-100 shrink-0 mt-0.5">{getIcon(item.category)}</div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          {item.unread && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                          {item.title}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{item.summary}</p>
                        <span className="text-[11px] text-slate-400 mt-1 inline-block">{item.time}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.actionLabel && onNavigate && (
                        <button onClick={() => onNavigate(item.targetPage)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold">
                          {item.actionLabel} <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      <button onClick={() => setItems((p) => p.map((x) => (x.id === item.id ? { ...x, unread: !x.unread } : x)))} className="px-2 py-1 rounded-lg border text-[11px] font-semibold text-slate-600">
                        {item.unread ? 'Read' : 'Unread'}
                      </button>
                      <button onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Send Batch Notice Modal */}
      {noticeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setNoticeOpen(false);
              notify(`Sent batch reminder to ${noticeBatch}`);
              setNoticeText('');
            }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-3"
          >
            <div className="flex justify-between items-center"><h3 className="font-bold text-slate-900">Send Batch Notice</h3><button type="button" onClick={() => setNoticeOpen(false)}><X className="w-4 h-4" /></button></div>
            <select value={noticeBatch} onChange={(e) => setNoticeBatch(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option>PY-2026-A</option><option>PY-2026-B</option><option>FS-2026-A</option></select>
            <textarea required rows={3} placeholder="Reminder message for students..." value={noticeText} onChange={(e) => setNoticeText(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <button type="submit" className="w-full py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Send Notice</button>
          </form>
        </div>
      )}

      {prefsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-3 text-sm">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-bold text-slate-900">Notification Preferences</h3><button onClick={() => setPrefsOpen(false)}><X className="w-4 h-4" /></button></div>
            <label className="flex items-center justify-between"><span>In-App Bell Alerts</span><input type="checkbox" defaultChecked /></label>
            <label className="flex items-center justify-between"><span>Push Notifications</span><input type="checkbox" defaultChecked /></label>
            <label className="flex items-center justify-between"><span>Email Alerts</span><input type="checkbox" defaultChecked /></label>
            <button onClick={() => setPrefsOpen(false)} className="w-full py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Save</button>
          </div>
        </div>
      )}
    </div>
  );
}
