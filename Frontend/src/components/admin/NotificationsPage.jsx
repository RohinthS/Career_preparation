import { useEffect, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Settings,
  Search,
  Briefcase,
  Users,
  Megaphone,
  AlertCircle,
  X,
} from 'lucide-react';

const INITIAL_FEED = [
  { id: 'N-1', group: 'Today', category: 'Applications', title: 'New Application: Aarav Sharma applied for TCS Digital', summary: 'Submitted resume (88/100 ATS) for Software Engineer.', time: '10m ago', unread: true },
  { id: 'N-2', group: 'Today', category: 'Trainer', title: 'Dr. Kavita Rao completed Module 2 for PY-2026-A', summary: 'Python Arrays & Strings assessment is now unlocked for PY-2026-A.', time: '25m ago', unread: true },
  { id: 'N-3', group: 'Today', category: 'Student', title: 'Priya Nair uploaded an updated resume (v2)', summary: 'Ready for review in Resume Management.', time: '45m ago', unread: true },
  { id: 'N-4', group: 'Today', category: 'Job Drives', title: 'Zoho Corp Drive Closing in 48 Hours', summary: '12 openings • 86 applications received so far.', time: '1h ago', unread: true },
  { id: 'N-5', group: 'Yesterday', category: 'Trainer', title: 'Rahul Mehta submitted 4 Mock Interview evaluations', summary: 'Completed technical & HR feedback for FS-2026-A.', time: 'Yesterday', unread: false },
  { id: 'N-6', group: 'Yesterday', category: 'Student', title: 'At-Risk Alert: Rohan Verma scored 45% in React Hooks Lab', summary: 'Flagged for 1-on-1 trainer mentoring.', time: 'Yesterday', unread: false },
  { id: 'N-7', group: 'Yesterday', category: 'Announcements', title: 'Mock Interview Batch #12 Schedule Published', summary: 'Sent to 50 students and 3 trainers.', time: 'Yesterday', unread: false },
  { id: 'N-8', group: 'Earlier', category: 'System', title: 'Nightly Assessment Grading Completed', summary: 'All 42 submissions for DSA Mock 4 have been scored.', time: '3d ago', unread: false },
];

export default function NotificationsPage() {
  const [items, setItems] = useState(INITIAL_FEED);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [prefs, setPrefs] = useState({ inApp: true, push: true, email: true });

  useEffect(() => {
    fetch('/api/admin/notifications')
      .then((r) => r.json())
      .then((backendItems) => {
        if (Array.isArray(backendItems) && backendItems.length > 0) {
          const mapped = backendItems.map((b) => ({
            id: b.id,
            group: 'Today',
            category: 'System',
            title: b.title,
            summary: `Target: ${b.target || 'Admin'}`,
            time: b.time || 'Just now',
            unread: !b.read,
          }));
          setItems((prev) => [...mapped, ...prev.filter((p) => !mapped.some((m) => m.id === p.id))]);
        }
      })
      .catch(() => {});
  }, []);

  const unreadCount = items.filter((i) => i.unread).length;

  const markAllRead = () => setItems((prev) => prev.map((i) => ({ ...i, unread: false })));
  const toggleRead = (id) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, unread: !i.unread } : i)));
  const dismiss = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const filtered = items.filter((i) => {
    if (tab === 'Unread' && !i.unread) return false;
    if (!['All', 'Unread'].includes(tab) && i.category !== tab) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return i.title.toLowerCase().includes(q) || i.summary.toLowerCase().includes(q);
    }
    return true;
  });

  const groups = ['Today', 'Yesterday', 'Earlier'];

  const getIcon = (cat) => {
    if (cat === 'Job Drives') return <Briefcase className="w-4 h-4 text-sky-600" />;
    if (cat === 'Applications') return <Users className="w-4 h-4 text-indigo-600" />;
    if (cat === 'Announcements') return <Megaphone className="w-4 h-4 text-emerald-600" />;
    return <AlertCircle className="w-4 h-4 text-amber-600" />;
  };

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-indigo-600" />
          <span className="font-bold text-slate-900 text-sm">Activity Feed</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-600 text-white">
              {unreadCount} unread
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark All as Read
          </button>
          <button
            onClick={() => setPrefsOpen(true)}
            title="Notification Preferences"
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Unread', 'Trainer', 'Student', 'Applications', 'Job Drives', 'Announcements', 'System'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-60">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notifications..." className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg" />
        </div>
      </div>

      {/* Chronological Feed */}
      <div className="space-y-5">
        {groups.map((grp) => {
          const groupItems = filtered.filter((i) => i.group === grp);
          if (groupItems.length === 0) return null;
          return (
            <div key={grp} className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 sticky top-16 bg-slate-50 py-1">
                {grp}
              </div>
              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
                {groupItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors ${
                      item.unread ? 'border-l-4 border-l-indigo-600 bg-indigo-50/20' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-100 shrink-0 mt-0.5">{getIcon(item.category)}</div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          {item.unread && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                          {item.title}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{item.summary}</p>
                        <span className="text-[11px] text-slate-400 mt-1 inline-block">{item.time}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => toggleRead(item.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-white"
                      >
                        {item.unread ? 'Mark Read' : 'Mark Unread'}
                      </button>
                      <button
                        onClick={() => dismiss(item.id)}
                        title="Dismiss"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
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

      {/* Preferences Modal */}
      {prefsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm">Notification Preferences</h3>
              <button onClick={() => setPrefsOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2.5 text-sm">
              <label className="flex items-center justify-between"><span>In-App Bell Alerts</span><input type="checkbox" checked={prefs.inApp} onChange={(e) => setPrefs({ ...prefs, inApp: e.target.checked })} /></label>
              <label className="flex items-center justify-between"><span>Push Notifications</span><input type="checkbox" checked={prefs.push} onChange={(e) => setPrefs({ ...prefs, push: e.target.checked })} /></label>
              <label className="flex items-center justify-between"><span>Email Digests</span><input type="checkbox" checked={prefs.email} onChange={(e) => setPrefs({ ...prefs, email: e.target.checked })} /></label>
            </div>
            <button onClick={() => setPrefsOpen(false)} className="w-full py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">Save Preferences</button>
          </div>
        </div>
      )}
    </div>
  );
}
