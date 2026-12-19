import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

const MODULE_DATA = {
  // Admin modules
  students: {
    subtitle: 'Manage enrolled students, batch assignments, and placement status.',
    stats: [
      { label: 'Total Enrolled', value: '500' },
      { label: 'Active', value: '414' },
      { label: 'Placed', value: '86' },
    ],
    headers: ['Student Name', 'Course', 'Prep Level', 'Avg Score', 'Status'],
    rows: [
      ['Aarav Sharma', 'Full Stack', 'Advanced', '85%', 'Active'],
      ['Priya Nair', 'Data Analytics', 'Intermediate', '78%', 'Active'],
      ['Rohan Verma', 'Python', 'Beginner', '62%', 'Pending'],
      ['Karthik Reddy', 'Full Stack', 'Advanced', '91%', 'Placed'],
    ],
  },
  trainers: {
    subtitle: 'Manage faculty, subject specializations, and assigned student cohorts.',
    stats: [
      { label: 'Total Trainers', value: '25' },
      { label: 'Active Batches', value: '18' },
      { label: 'Avg Rating', value: '4.7 / 5' },
    ],
    headers: ['Trainer Name', 'Specialization', 'Assigned Students', 'Status'],
    rows: [
      ['Dr. Kavita Rao', 'Python & DSA', '50', 'Active'],
      ['Rahul Mehta', 'Full Stack & System Design', '45', 'Active'],
      ['Anjali Deshmukh', 'Aptitude & Reasoning', '60', 'Active'],
    ],
  },
  courses: {
    subtitle: 'Manage curriculum, subjects, and module completion.',
    stats: [
      { label: 'Total Courses', value: '18' },
      { label: 'Total Subjects', value: '54' },
      { label: 'Avg Completion', value: '76%' },
    ],
    headers: ['Course Name', 'Subjects', 'Enrolled Students', 'Avg Score'],
    rows: [
      ['Full Stack Development', '6', '145', '84%'],
      ['Python & Data Structures', '5', '130', '81%'],
      ['Data Analytics', '4', '110', '78%'],
      ['Java Enterprise', '5', '115', '75%'],
    ],
  },
  'question-bank': {
    subtitle: 'Browse, filter, and manage aptitude, technical, and HR questions.',
    stats: [
      { label: 'Total Questions', value: '2,450' },
      { label: 'Technical MCQs', value: '1,120' },
      { label: 'Aptitude & Reasoning', value: '980' },
    ],
    headers: ['Topic', 'Category', 'Difficulty', 'Questions'],
    rows: [
      ['Python Arrays & Strings', 'Technical', 'Medium', '240'],
      ['Quantitative Percentages', 'Aptitude', 'Easy', '185'],
      ['SQL Joins & Indexing', 'Technical', 'Hard', '160'],
      ['Logical Puzzles', 'Reasoning', 'Medium', '210'],
    ],
  },
  assessments: {
    subtitle: 'Schedule tests, assign cohorts, and monitor completion rates.',
    stats: [
      { label: 'Total Assessments', value: '42' },
      { label: 'Upcoming', value: '6' },
      { label: 'Avg Pass Rate', value: '74%' },
    ],
    headers: ['Assessment Title', 'Course', 'Date', 'Assigned'],
    rows: [
      ['DSA & Problem Solving - Mock 4', 'Python', '2026-12-18', '145'],
      ['Aptitude & Quantitative Sprint', 'All', '2026-12-20', '210'],
      ['Full Stack System Design', 'Full Stack', '2026-12-22', '98'],
    ],
  },
  resources: {
    subtitle: 'Study guides, cheat sheets, and recorded video lectures.',
    stats: [
      { label: 'Documents', value: '124' },
      { label: 'Video Lectures', value: '68' },
      { label: 'Downloads', value: '3,420' },
    ],
    headers: ['Resource Title', 'Category', 'Format', 'Updated'],
    rows: [
      ['Python DSA Cheat Sheet', 'Technical', 'PDF', '2026-12-10'],
      ['Quantitative Formulas', 'Aptitude', 'PDF', '2026-12-08'],
      ['HR Interview Playbook', 'HR Prep', 'Video + PDF', '2026-12-05'],
    ],
  },
  'mock-interviews': {
    subtitle: 'Coordinate mock interview panels and track completion.',
    stats: [
      { label: 'Scheduled', value: '82' },
      { label: 'Completed', value: '156' },
      { label: 'Pending Feedback', value: '14' },
    ],
    headers: ['Student', 'Interviewer', 'Type', 'Status'],
    rows: [
      ['Aarav Sharma', 'Dr. Kavita Rao', 'Technical', 'Completed'],
      ['Priya Nair', 'Rahul Mehta', 'Technical + HR', 'Scheduled'],
      ['Rohan Verma', 'Dr. Kavita Rao', 'Remedial Mock', 'Pending'],
    ],
  },
  resumes: {
    subtitle: 'Review student resumes and approve them for placement drives.',
    stats: [
      { label: 'Approved', value: '298' },
      { label: 'Pending Review', value: '64' },
      { label: 'Needs Revision', value: '28' },
    ],
    headers: ['Student', 'Course', 'Submitted', 'Status'],
    rows: [
      ['Aarav Sharma', 'Full Stack', '2026-12-12', 'Approved'],
      ['Priya Nair', 'Data Analytics', '2026-12-14', 'Pending Review'],
      ['Rohan Verma', 'Python', '2026-12-15', 'Needs Revision'],
    ],
  },
  jobs: {
    subtitle: 'Publish and manage campus placement job opportunities.',
    stats: [
      { label: 'Active Drives', value: '12' },
      { label: 'Total Applications', value: '614' },
      { label: 'Offers Made', value: '86' },
    ],
    headers: ['Company', 'Role', 'Applications', 'Status'],
    rows: [
      ['TCS Digital', 'Software Engineer', '142', 'Interviewing'],
      ['Infosys', 'Systems Engineer', '198', 'Open'],
      ['Zoho Corp', 'Full Stack Developer', '86', 'Interviewing'],
    ],
  },
  applications: {
    subtitle: 'Track student job applications across all active drives.',
    stats: [
      { label: 'Submitted', value: '614' },
      { label: 'Shortlisted', value: '184' },
      { label: 'Selected', value: '86' },
    ],
    headers: ['Student', 'Company', 'Role', 'Stage'],
    rows: [
      ['Aarav Sharma', 'TCS Digital', 'Software Engineer', 'Technical Round'],
      ['Karthik Reddy', 'Zoho Corp', 'Full Stack Developer', 'Offer Accepted'],
      ['Priya Nair', 'Infosys', 'Systems Engineer', 'Shortlisted'],
    ],
  },
  announcements: {
    subtitle: 'Broadcast important placement and assessment updates.',
    stats: [
      { label: 'Published', value: '28' },
      { label: 'This Month', value: '6' },
    ],
    headers: ['Title', 'Audience', 'Date', 'Status'],
    rows: [
      ['TCS Digital Drive Registration Open', 'All Final Year', '2026-12-15', 'Sent'],
      ['Mock Interview Batch #12 Schedule', 'Python & Java', '2026-12-13', 'Sent'],
    ],
  },
  notifications: {
    subtitle: 'System alerts and recent activity notifications.',
    stats: [
      { label: 'Unread', value: '5' },
      { label: 'Total', value: '48' },
    ],
    headers: ['Notification', 'Category', 'Time'],
    rows: [
      ['14 new resumes awaiting approval', 'Resume Review', '20 mins ago'],
      ['DSA Mock 4 scheduled for Dec 18', 'Assessment', '2 hours ago'],
    ],
  },
  reports: {
    subtitle: 'Exportable institutional placement and preparation analytics.',
    stats: [
      { label: 'Generated Reports', value: '16' },
      { label: 'Placement Rate', value: '17.2%' },
    ],
    headers: ['Report Name', 'Period', 'Format', 'Action'],
    rows: [
      ['Monthly Placement Summary', 'Dec 2026', 'PDF / CSV', 'Ready'],
      ['Course-wise Assessment Report', 'Q4 2026', 'PDF / CSV', 'Ready'],
    ],
  },
  settings: {
    subtitle: 'Configure institution profile, scoring rules, and portal preferences.',
    stats: [
      { label: 'Active Roles', value: '3' },
      { label: 'API Mode', value: 'In-Memory' },
    ],
    headers: ['Setting', 'Current Value', 'Status'],
    rows: [
      ['Institution Name', 'CAREERPREP Institute', 'Active'],
      ['Placement Readiness Threshold', '70%', 'Configured'],
    ],
  },
  'audit-logs': {
    subtitle: 'Security and administrative action trail.',
    stats: [
      { label: 'Events Today', value: '34' },
      { label: 'Alerts', value: '0' },
    ],
    headers: ['User', 'Action', 'Timestamp'],
    rows: [
      ['Admin', 'Approved 14 student resumes', '35 mins ago'],
      ['Dr. Kavita Rao', 'Published 25 Technical MCQs', '10 mins ago'],
    ],
  },
  // Trainer-specific aliases
  'my-students': {
    subtitle: 'View and mentor students assigned to your cohort.',
    stats: [
      { label: 'Assigned Students', value: '50' },
      { label: 'Top Performers', value: '14' },
      { label: 'Need Attention', value: '5' },
    ],
    headers: ['Student', 'Course', 'Avg Score', 'Status'],
    rows: [
      ['Aarav Sharma', 'Python', '85%', 'On Track'],
      ['Priya Nair', 'Java', '62%', 'Needs Practice'],
      ['Rohan Verma', 'Full Stack', '45%', 'At Risk'],
    ],
  },
  'student-performance': {
    subtitle: 'Compare assessment scores and topic mastery across your cohort.',
    stats: [
      { label: 'Cohort Avg', value: '76%' },
      { label: 'Pass Rate', value: '78%' },
    ],
    headers: ['Student', 'Aptitude', 'Technical', 'HR'],
    rows: [
      ['Aarav Sharma', '82%', '88%', '85%'],
      ['Priya Nair', '68%', '58%', '74%'],
      ['Rohan Verma', '50%', '41%', '60%'],
    ],
  },
  'my-courses': {
    subtitle: 'Subjects and batches you are currently teaching.',
    stats: [
      { label: 'Assigned Courses', value: '3' },
      { label: 'Total Students', value: '50' },
    ],
    headers: ['Course', 'Batch', 'Students', 'Avg Score'],
    rows: [
      ['Python & DSA', 'Batch A', '22', '82%'],
      ['Java OOP', 'Batch B', '16', '71%'],
      ['Full Stack', 'Batch C', '12', '74%'],
    ],
  },
  'practice-activities': {
    subtitle: 'Daily coding and aptitude practice sets assigned to students.',
    stats: [
      { label: 'Active Sets', value: '15' },
      { label: 'Avg Completion', value: '72%' },
    ],
    headers: ['Activity', 'Topic', 'Assigned', 'Completed'],
    rows: [
      ['Python Arrays Sprint', 'Arrays', '50', '38'],
      ['OOP Design Drill', 'OOP', '50', '31'],
    ],
  },
  'mock-schedule': {
    subtitle: 'Your upcoming mock interview slots with assigned students.',
    stats: [
      { label: 'Today', value: '4' },
      { label: 'This Week', value: '8' },
    ],
    headers: ['Student', 'Time', 'Type', 'Status'],
    rows: [
      ['Aarav Sharma', '10:30 AM', 'Technical', 'Completed'],
      ['Priya Nair', '12:00 PM', 'Technical + HR', 'Pending'],
      ['Rohan Verma', '03:00 PM', 'Remedial Mock', 'Pending'],
    ],
  },
  'interview-feedback': {
    subtitle: 'Submit ratings and actionable feedback for completed interviews.',
    stats: [
      { label: 'Feedback Pending', value: '9' },
      { label: 'Submitted', value: '24' },
    ],
    headers: ['Student', 'Interview Date', 'Type', 'Feedback'],
    rows: [
      ['Priya Nair', '2026-12-16', 'Technical + HR', 'Pending'],
      ['Rohan Verma', '2026-12-16', 'Remedial Mock', 'Pending'],
    ],
  },
  'resume-reviews': {
    subtitle: 'Review and approve resumes submitted by your assigned students.',
    stats: [
      { label: 'Pending Review', value: '6' },
      { label: 'Approved', value: '38' },
    ],
    headers: ['Student', 'Course', 'Submitted', 'Status'],
    rows: [
      ['Priya Nair', 'Java', '2026-12-15', 'Pending Review'],
      ['Rohan Verma', 'Full Stack', '2026-12-14', 'Needs Revision'],
    ],
  },
  'performance-reports': {
    subtitle: 'Downloadable performance summaries for your assigned students.',
    stats: [
      { label: 'Cohort Avg', value: '76%' },
      { label: 'Weakest Topic', value: 'Python Arrays (45%)' },
    ],
    headers: ['Report', 'Scope', 'Generated'],
    rows: [
      ['Weekly Cohort Progress', '50 Students', '2026-12-15'],
      ['Weak-Topic Analysis', 'Python & Java', '2026-12-12'],
    ],
  },
};

export default function ModuleView({ moduleId, title }) {
  const [query, setQuery] = useState('');
  const info = MODULE_DATA[moduleId] || {
    subtitle: `Manage ${title} records and activities.`,
    stats: [{ label: 'Total Records', value: '12' }],
    headers: ['Name', 'Category', 'Status'],
    rows: [['Sample Entry', title, 'Active']],
  };

  const filteredRows = info.rows.filter((row) =>
    row.some((cell) => String(cell).toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{info.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {info.stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xl font-bold text-slate-900">{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              {info.headers.map((h) => (
                <th key={h} className="px-5 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-5 py-3 text-slate-700">
                    {cIdx === 0 ? <span className="font-medium text-slate-900">{cell}</span> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
