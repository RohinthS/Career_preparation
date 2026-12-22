import { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Video,
  Briefcase,
  TrendingUp,
  User,
  GraduationCap,
  LogOut,
  ChevronDown,
  ChevronRight,
  X,
} from 'lucide-react';

export const STUDENT_SIDEBAR_SECTIONS = [
  {
    title: null,
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      {
        id: 'learning',
        label: 'Learning',
        icon: BookOpen,
        children: [
          { id: 'aptitude', label: 'Aptitude & Reasoning' },
          { id: 'technical', label: 'Technical Prep' },
          { id: 'hr-prep', label: 'HR Prep' },
          { id: 'verbal', label: 'Verbal' },
          { id: 'saved-questions', label: 'Saved Questions' },
        ],
      },
      {
        id: 'assessments',
        label: 'Assessments',
        icon: ClipboardCheck,
        children: [
          { id: 'take-tests', label: 'Take Tests' },
          { id: 'practice-tests', label: 'Practice Tests' },
          { id: 'mock-tests', label: 'Mock Tests' },
          { id: 'test-history', label: 'Test History' },
        ],
      },
      { id: 'mock-interviews', label: 'Mock Interviews', icon: Video },
      {
        id: 'job-opportunities',
        label: 'Job Opportunities',
        icon: Briefcase,
        children: [
          { id: 'all-jobs', label: 'All Jobs' },
          { id: 'eligible-jobs', label: 'Eligible' },
          { id: 'saved-jobs', label: 'Saved' },
          { id: 'my-applications', label: 'My Applications' },
        ],
      },
      {
        id: 'my-performance',
        label: 'My Performance',
        icon: TrendingUp,
        children: [
          { id: 'my-progress', label: 'Progress' },
          { id: 'skill-gap', label: 'Skill Gap Analysis' },
        ],
      },
      {
        id: 'profile-resume',
        label: 'My Profile & Resume',
        icon: User,
        children: [
          { id: 'my-profile', label: 'Profile Details' },
          { id: 'my-resume', label: 'Resume' },
        ],
      },
    ],
  },
];

export default function StudentSidebar({ activeItem, onSelect, onLogout, isOpen = false, onClose }) {
  const [expanded, setExpanded] = useState({ learning: true });

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-bold tracking-wider text-sm">CAREERPREP</div>
              <div className="text-[11px] font-semibold tracking-widest text-sky-400">STUDENT</div>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {STUDENT_SIDEBAR_SECTIONS[0].items.map((item) => {
          const Icon = item.icon;
          const hasChildren = !!item.children?.length;
          const isOpen = !!expanded[item.id];
          const isActive = activeItem === item.id || item.children?.some((c) => c.id === activeItem);

          return (
            <div key={item.id}>
              <button
                onClick={() => {
                  if (hasChildren) {
                    toggleExpand(item.id);
                  } else {
                    onSelect(item.id);
                    onClose?.();
                  }
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive && !hasChildren
                    ? 'bg-sky-600 text-white shadow-sm'
                    : isActive
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {hasChildren && (
                  isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {hasChildren && isOpen && (
                <ul className="mt-1 ml-6 pl-3 border-l border-slate-800 space-y-1">
                  {item.children.map((sub) => (
                    <li key={sub.id}>
                      <button
                        onClick={() => {
                          onSelect(sub.id);
                          onClose?.();
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          activeItem === sub.id
                            ? 'bg-sky-600 text-white'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                        }`}
                      >
                        {sub.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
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
