import {
  LayoutDashboard,
  Users,
  TrendingUp,
  BookOpen,
  HelpCircle,
  Activity,
  ClipboardCheck,
  CalendarClock,
  MessageSquare,
  FileText,
  BarChart3,
  Bell,
  Settings,
  GraduationCap,
  LogOut,
  X,
} from 'lucide-react';

export const TRAINER_SIDEBAR_SECTIONS = [
  {
    title: null,
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'STUDENT MANAGEMENT',
    items: [
      { id: 'my-students', label: 'My Students', icon: Users },
      { id: 'student-performance', label: 'Student Performance', icon: TrendingUp },
    ],
  },
  {
    title: 'LEARNING MANAGEMENT',
    items: [
      { id: 'my-courses', label: 'My Courses / Subjects', icon: BookOpen },
      { id: 'question-bank', label: 'Question Bank', icon: HelpCircle },
      { id: 'practice-activities', label: 'Practice Activities', icon: Activity },
      { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    ],
  },
  {
    title: 'PLACEMENT PREPARATION',
    items: [
      { id: 'mock-schedule', label: 'Mock Interview Schedule', icon: CalendarClock },
      { id: 'interview-feedback', label: 'Interview Feedback', icon: MessageSquare },
      { id: 'resume-reviews', label: 'Resume Reviews', icon: FileText },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [{ id: 'performance-reports', label: 'Performance Reports', icon: BarChart3 }],
  },
  {
    title: 'ACCOUNT',
    items: [
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function TrainerSidebar({ activeItem, onSelect, onLogout, isOpen = false, onClose }) {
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
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-bold tracking-wider text-sm">CAREERPREP</div>
              <div className="text-[11px] font-semibold tracking-widest text-emerald-400">TRAINER</div>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {TRAINER_SIDEBAR_SECTIONS.map((section, idx) => (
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
                          ? 'bg-emerald-600 text-white shadow-sm'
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
