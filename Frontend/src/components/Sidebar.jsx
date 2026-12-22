import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  HelpCircle,
  ClipboardCheck,
  FolderOpen,
  Video,
  FileText,
  Briefcase,
  Send,
  Megaphone,
  Bell,
  BarChart3,
  Settings,
  ShieldAlert,
  GraduationCap,
  LogOut,
  X,
} from 'lucide-react';

export const SIDEBAR_SECTIONS = [
  {
    title: null,
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'USER MANAGEMENT',
    items: [
      { id: 'students', label: 'Students', icon: Users },
      { id: 'trainers', label: 'Trainers', icon: UserCheck },
    ],
  },
  {
    title: 'ACADEMIC MANAGEMENT',
    items: [
      { id: 'question-bank', label: 'Question Bank', icon: HelpCircle },
      { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
      { id: 'resources', label: 'Learning Resources', icon: FolderOpen },
    ],
  },
  {
    title: 'PLACEMENT MANAGEMENT',
    items: [
      { id: 'mock-interviews', label: 'Mock Interviews', icon: Video },
      { id: 'resumes', label: 'Resume Management', icon: FileText },
      { id: 'jobs', label: 'Job Opportunities', icon: Briefcase },
      { id: 'applications', label: 'Applications', icon: Send },
    ],
  },
  {
    title: 'COMMUNICATION',
    items: [
      { id: 'announcements', label: 'Announcements', icon: Megaphone },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [{ id: 'reports', label: 'Reports & Analytics', icon: BarChart3 }],
  },
  {
    title: 'SETTINGS',
    items: [
      { id: 'roles', label: 'User Roles & Permissions', icon: ShieldAlert },
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'audit-logs', label: 'Audit Logs', icon: ShieldAlert },
    ],
  },
];

export default function Sidebar({ activeItem, onSelect, onLogout, isOpen = false, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800 transform transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-bold tracking-wider text-sm">CAREERPREP</div>
              <div className="text-[11px] font-semibold tracking-widest text-indigo-400">ADMIN</div>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {SIDEBAR_SECTIONS.map((section, idx) => (
          <div key={idx}>
            {section.title && (
              <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {section.title}
              </div>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeItem === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        onSelect(item.id);
                        onClose?.();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-slate-800 hover:text-rose-300 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
    </>
  );
}
