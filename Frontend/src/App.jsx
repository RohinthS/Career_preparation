import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar, { SIDEBAR_SECTIONS } from './components/Sidebar';
import KpiCards from './components/KpiCards';
import DashboardCharts from './components/DashboardCharts';
import DashboardTables from './components/DashboardTables';
import TrainerDashboard from './components/TrainerDashboard';
import StudentDashboard from './components/StudentDashboard';
import LoginPage from './components/LoginPage';
import ModuleView from './components/ModuleView';
import StudentsPage from './components/admin/StudentsPage';
import TrainersPage from './components/admin/TrainersPage';
import ResumesPage from './components/admin/ResumesPage';
import JobsPage from './components/admin/JobsPage';
import ApplicationsPage from './components/admin/ApplicationsPage';
import AnnouncementsPage from './components/admin/AnnouncementsPage';
import NotificationsPage from './components/admin/NotificationsPage';
import ReportsPage from './components/admin/ReportsPage';
import RolesPage from './components/admin/RolesPage';
import SettingsPage from './components/admin/SettingsPage';
import AuditLogsPage from './components/admin/AuditLogsPage';
import QuestionBankPage from './components/admin/QuestionBankPage';
import ResourcesPage from './components/admin/ResourcesPage';
import { CoursesPage, AssessmentsPage } from './components/admin/CoursesAndAssessments';
import {
  InterviewsPage,
} from './components/admin/AdminExtraPages';

export default function App() {
  const [portal, setPortal] = useState('login'); // 'login' | 'admin' | 'trainer' | 'student'
  const [trainerUser, setTrainerUser] = useState(null);
  const [studentUser, setStudentUser] = useState(null);
  const [activeItem, setActiveItem] = useState('dashboard');
  const [regFilter, setRegFilter] = useState('monthly');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/dashboard/overview?regFilter=${regFilter}`)
      .then((res) => {
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [regFilter]);

  if (portal === 'login') {
    return (
      <LoginPage
        onAdminLogin={() => setPortal('admin')}
        onTrainerLogin={(trainer) => {
          setTrainerUser(trainer);
          setPortal('trainer');
        }}
        onStudentLogin={(student) => {
          setStudentUser(student);
          setPortal('student');
        }}
      />
    );
  }

  if (portal === 'student') {
    return (
      <StudentDashboard
        student={studentUser}
        onLogout={() => {
          setStudentUser(null);
          setPortal('login');
        }}
      />
    );
  }

  if (portal === 'trainer') {
    return (
      <TrainerDashboard
        trainer={trainerUser}
        onLogout={() => {
          setTrainerUser(null);
          setPortal('login');
        }}
      />
    );
  }

  const activeLabel =
    SIDEBAR_SECTIONS.flatMap((s) => s.items).find((i) => i.id === activeItem)?.label ||
    'Dashboard';

  if (portal === 'login') {
    return (
      <LoginPage
        onAdminLogin={() => setPortal('admin')}
        onTrainerLogin={(trainer) => {
          setTrainerUser(trainer);
          setPortal('trainer');
        }}
        onStudentLogin={(student) => {
          setStudentUser(student);
          setPortal('student');
        }}
      />
    );
  }

  if (portal === 'student') {
    return (
      <StudentDashboard
        student={studentUser}
        onLogout={() => {
          setStudentUser(null);
          setPortal('login');
        }}
      />
    );
  }

  if (portal === 'trainer') {
    return (
      <TrainerDashboard
        trainer={trainerUser}
        onLogout={() => {
          setTrainerUser(null);
          setPortal('login');
        }}
      />
    );
  }

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar activeItem={activeItem} onSelect={setActiveItem} onLogout={() => setPortal('login')} isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileNavOpen(true)} className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">{activeLabel}</h1>
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                Complete overview of institutional placement preparation activities
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {data?.dataSource && (
              <span className="hidden md:inline-block text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
                Source: {data.dataSource === 'mongodb' ? 'MongoDB' : 'Prototype Data'}
              </span>
            )}
            <button
              onClick={() => setPortal('login')}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium whitespace-nowrap"
            >
              Sign Out
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              AD
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 space-y-6 max-w-[1600px] w-full mx-auto">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
              Could not reach backend API ({error}). Make sure the backend server is running on port 5000.
            </div>
          )}

          {activeItem === 'dashboard' ? (
            <>
              <KpiCards kpis={data?.kpis} />
              {loading && !data ? (
                <div className="text-sm text-slate-500 py-10 text-center">Loading dashboard...</div>
              ) : (
                <>
                  <DashboardCharts
                    data={data}
                    regFilter={regFilter}
                    onRegFilterChange={setRegFilter}
                  />
                  <DashboardTables data={data} />
                </>
              )}
            </>
          ) : activeItem === 'students' ? (
            <StudentsPage />
          ) : activeItem === 'trainers' ? (
            <TrainersPage />
          ) : activeItem === 'question-bank' ? (
            <QuestionBankPage />
          ) : activeItem === 'assessments' ? (
            <AssessmentsPage />
          ) : activeItem === 'resources' ? (
            <ResourcesPage />
          ) : activeItem === 'mock-interviews' ? (
            <InterviewsPage />
          ) : activeItem === 'resumes' ? (
            <ResumesPage />
          ) : activeItem === 'jobs' ? (
            <JobsPage />
          ) : activeItem === 'applications' ? (
            <ApplicationsPage />
          ) : activeItem === 'reports' ? (
            <ReportsPage />
          ) : activeItem === 'announcements' ? (
            <AnnouncementsPage />
          ) : activeItem === 'notifications' ? (
            <NotificationsPage />
          ) : activeItem === 'roles' ? (
            <RolesPage />
          ) : activeItem === 'settings' ? (
            <SettingsPage />
          ) : activeItem === 'audit-logs' ? (
            <AuditLogsPage />
          ) : (
            <ModuleView moduleId={activeItem} title={activeLabel} />
          )}
        </main>
      </div>
    </div>
  );
}
