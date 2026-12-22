import { useState } from 'react';
import { LogOut, Layers, Menu } from 'lucide-react';
import TrainerSidebar, { TRAINER_SIDEBAR_SECTIONS } from './TrainerSidebar';
import StudentProfileModal from './StudentProfileModal';
import { INITIAL_TRAINER_STATE } from './trainer/trainerStore';
import TrainerOverviewPage from './trainer/TrainerOverviewPage';
import MyStudentsPage from './trainer/MyStudentsPage';
import StudentPerformancePage from './trainer/StudentPerformancePage';
import MyCoursesPage from './trainer/MyCoursesPage';
import TrainerPracticeActivitiesPage from './trainer/TrainerPracticeActivitiesPage';
import TrainerMockSchedulePage from './trainer/TrainerMockSchedulePage';
import TrainerPerformanceReportsPage from './trainer/TrainerPerformanceReportsPage';
import TrainerNotificationsPage from './trainer/TrainerNotificationsPage';
import { AssessmentsPage } from './admin/CoursesAndAssessments';
import QuestionBankPage from './admin/QuestionBankPage';
import TrainerInterviewFeedbackPage from './trainer/TrainerInterviewFeedbackPage';
import TrainerResumeReviewsPage from './trainer/TrainerResumeReviewsPage';
import {
  TrainerQuestionBankPage,
  PracticeActivitiesPage,
  TrainerAssessmentsPage,
} from './trainer/TrainerLearningPages';
import {
  MockSchedulePage,
  InterviewFeedbackPage,
  ResumeReviewsPage,
  PerformanceReportsPage,
  TrainerSettingsPage,
} from './trainer/TrainerPlacementAndAccountPages';

export default function TrainerDashboard({ trainer, onLogout }) {
  const [activeItem, setActiveItem] = useState('dashboard');
  const [selectedBatch, setSelectedBatch] = useState('All');
  const [state, setState] = useState(INITIAL_TRAINER_STATE);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const activeLabel =
    TRAINER_SIDEBAR_SECTIONS.flatMap((s) => s.items).find((i) => i.id === activeItem)?.label ||
    'Dashboard';

  const handleToggleModule = (batchId, moduleId) => {
    setState((prev) => ({
      ...prev,
      batchModuleCompletion: {
        ...prev.batchModuleCompletion,
        [batchId]: {
          ...(prev.batchModuleCompletion[batchId] || {}),
          [moduleId]: !prev.batchModuleCompletion?.[batchId]?.[moduleId],
        },
      },
    }));
  };

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <TrainerSidebar activeItem={activeItem} onSelect={setActiveItem} onLogout={onLogout} isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileNavOpen(true)} className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">{activeLabel}</h1>
              <p className="text-xs text-slate-500 truncate">
                Welcome back, {trainer?.name || 'Dr. Kavita Rao'} • Assigned Cohort Overview
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg text-xs">
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="bg-transparent font-semibold text-slate-700 focus:outline-none"
              >
                <option value="All">All Assigned Batches</option>
                {state.batches.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 space-y-6 max-w-[1600px] w-full mx-auto">
          {activeItem === 'dashboard' && (
            <TrainerOverviewPage state={state} selectedBatch={selectedBatch} onNavigate={setActiveItem} />
          )}
          {activeItem === 'my-students' && (
            <MyStudentsPage students={state.students} selectedBatch={selectedBatch} onViewStudent={setSelectedStudent} />
          )}
          {activeItem === 'student-performance' && (
            <StudentPerformancePage students={state.students} selectedBatch={selectedBatch} />
          )}
          {activeItem === 'question-bank' && <QuestionBankPage />}
          {activeItem === 'practice-activities' && (
            <TrainerPracticeActivitiesPage selectedBatch={selectedBatch} />
          )}
          {activeItem === 'assessments' && <AssessmentsPage />}
          {activeItem === 'mock-schedule' && (
            <TrainerMockSchedulePage selectedBatch={selectedBatch} />
          )}
          {activeItem === 'performance-reports' && (
            <TrainerPerformanceReportsPage selectedBatch={selectedBatch} />
          )}
          {activeItem === 'notifications' && (
            <TrainerNotificationsPage onNavigate={setActiveItem} />
          )}
          {activeItem === 'my-courses' && (
            <MyCoursesPage
              courses={state.courses}
              batches={state.batches}
              batchModuleCompletion={state.batchModuleCompletion}
              selectedBatch={selectedBatch}
              onToggleModule={handleToggleModule}
            />
          )}
          {activeItem === 'interview-feedback' && (
            <TrainerInterviewFeedbackPage selectedBatch={selectedBatch} />
          )}
          {activeItem === 'resume-reviews' && (
            <TrainerResumeReviewsPage selectedBatch={selectedBatch} />
          )}
          {activeItem === 'settings' && <TrainerSettingsPage trainer={trainer} />}
        </main>
      </div>

      <StudentProfileModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
    </div>
  );
}
