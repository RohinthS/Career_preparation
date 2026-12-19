export const adminStore = {
  students: [
    { id: 'STU-001', name: 'Aarav Sharma', email: 'aarav@careerprep.edu', course: 'Full Stack', batch: 'FS-2026-A', attendance: 92, avgScore: 85, prepProgress: 84, placementStatus: 'Active', active: true, registeredAt: '2026-10-12' },
    { id: 'STU-002', name: 'Priya Nair', email: 'priya@careerprep.edu', course: 'Data Analytics', batch: 'DA-2026-A', attendance: 88, avgScore: 78, prepProgress: 76, placementStatus: 'Active', active: true, registeredAt: '2026-10-18' },
    { id: 'STU-003', name: 'Rohan Verma', email: 'rohan@careerprep.edu', course: 'Python', batch: 'PY-2026-B', attendance: 74, avgScore: 62, prepProgress: 58, placementStatus: 'Pending', active: true, registeredAt: '2026-11-02' },
    { id: 'STU-004', name: 'Sneha Iyer', email: 'sneha@careerprep.edu', course: 'Java', batch: 'JV-2026-A', attendance: 95, avgScore: 89, prepProgress: 90, placementStatus: 'Active', active: true, registeredAt: '2026-11-10' },
    { id: 'STU-005', name: 'Karthik Reddy', email: 'karthik@careerprep.edu', course: 'Full Stack', batch: 'FS-2026-A', attendance: 96, avgScore: 93, prepProgress: 95, placementStatus: 'Placed', active: true, registeredAt: '2026-09-25' },
    { id: 'STU-006', name: 'Meera Deshmukh', email: 'meera@careerprep.edu', course: 'Data Analytics', batch: 'DA-2026-B', attendance: 81, avgScore: 71, prepProgress: 69, placementStatus: 'Inactive', active: false, registeredAt: '2026-11-20' },
  ],
  trainers: [
    { id: 'TR-101', name: 'Dr. Kavita Rao', email: 'kavita@careerprep.edu', qualification: 'Ph.D. Computer Science', specialization: 'Python & DSA', courses: ['Python', 'Full Stack'], batches: ['PY-2026-B', 'FS-2026-A'], assignedStudents: 50, rating: 4.8, evaluationsDone: 42 },
    { id: 'TR-102', name: 'Rahul Mehta', email: 'rahul@careerprep.edu', qualification: 'M.Tech Software Engg', specialization: 'Full Stack & System Design', courses: ['Full Stack'], batches: ['FS-2026-A'], assignedStudents: 45, rating: 4.7, evaluationsDone: 38 },
    { id: 'TR-103', name: 'Anjali Deshmukh', email: 'anjali@careerprep.edu', qualification: 'MBA & B.Tech', specialization: 'Aptitude & Reasoning', courses: ['All'], batches: ['FS-2026-A', 'DA-2026-A'], assignedStudents: 60, rating: 4.6, evaluationsDone: 51 },
  ],
  courses: [],
  questions: [
    { id: 'Q-101', category: 'Aptitude', subject: 'Quantitative Aptitude', topic: 'Percentages', type: 'Single-Correct MCQ', difficulty: 'Easy', marks: 2, negativeMarks: 0.5, createdBy: 'Admin', text: 'If a price increases by 20% and then decreases by 20%, what is the net change?', options: ['0%', '4% decrease', '4% increase', '2% decrease'], correctAnswer: '4% decrease', explanation: 'Net % = x + y + xy/100 = 20 - 20 - 4 = -4%.', tags: ['percentages', 'tcs'], status: 'Active' },
    { id: 'Q-102', category: 'Technical', subject: 'Python', topic: 'Arrays & Strings', type: 'Code Output Prediction', difficulty: 'Medium', marks: 4, negativeMarks: 1, createdBy: 'Dr. Kavita Rao', language: 'Python', codeSnippet: 'arr = [1, 2, 3, 4]\nprint(arr[::-2])', text: 'What is the output of print([1, 2, 3, 4][::-2])?', options: ['[4, 2]', '[2, 4]', '[4, 3]', '[1, 3]'], correctAnswer: '[4, 2]', explanation: 'Step -2 reverses the list and picks every 2nd element.', tags: ['python', 'slicing'], status: 'Active' },
    { id: 'Q-103', category: 'Technical', subject: 'SQL', topic: 'Joins & Aggregation', type: 'SQL Query Writing', difficulty: 'Hard', marks: 5, negativeMarks: 1, createdBy: 'Admin', language: 'SQL', codeSnippet: 'SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON d.id = e.dept_id GROUP BY d.name;', text: 'Write a SQL query to find the number of employees in each department including empty departments.', options: [], correctAnswer: 'LEFT JOIN with GROUP BY d.name', explanation: 'LEFT JOIN preserves departments with 0 employees.', tags: ['sql', 'joins'], status: 'Active' },
    { id: 'Q-104', category: 'Aptitude', subject: 'Logical Reasoning', topic: 'Number Series', type: 'Numerical Answer', difficulty: 'Medium', marks: 2, negativeMarks: 0, createdBy: 'Anjali Deshmukh', text: 'Find the next number in the series: 2, 6, 12, 20, 30, ?', options: [], correctAnswer: '42', explanation: 'Differences are +4, +6, +8, +10, +12.', tags: ['series', 'aptitude'], status: 'Active' },
  ],
  assessments: [
    { id: 'ASM-1', title: 'DSA & Problem Solving - Mock 4', course: 'Python & DSA', subject: 'Data Structures', topic: 'Arrays & Strings', batch: 'PY-2026-B', duration: 60, totalMarks: 100, passMarks: 40, negativeMarking: true, attempts: 1, schedule: '2026-12-18 10:00', status: 'Published', submissions: 34, passRate: 76, questionIds: ['Q-102'] },
    { id: 'ASM-2', title: 'Aptitude & Quantitative Sprint', course: 'Full Stack Development', subject: 'Quantitative', topic: 'Percentages', batch: 'FS-2026-A', duration: 45, totalMarks: 50, passMarks: 20, negativeMarking: true, attempts: 2, schedule: '2026-12-20 14:00', status: 'Published', submissions: 42, passRate: 81, questionIds: ['Q-101'] },
    { id: 'ASM-3', title: 'Full Stack System Design', course: 'Full Stack Development', subject: 'React & Frontend', topic: 'Hooks & State', batch: 'FS-2026-A', duration: 90, totalMarks: 100, passMarks: 50, negativeMarking: false, attempts: 1, schedule: '2026-12-22 11:00', status: 'Draft', submissions: 0, passRate: 0, questionIds: ['Q-103'] },
  ],
  resources: [
    { id: 'RES-1', title: 'Python DSA Cheat Sheet', type: 'PDF', course: 'Python & DSA', topic: 'Arrays & Strings', url: 'https://example.com/python-dsa.pdf', usageCount: 342, updatedAt: '2026-12-10' },
    { id: 'RES-2', title: 'React Hooks Deep Dive', type: 'Video', course: 'Full Stack Development', topic: 'Hooks & State', url: 'https://example.com/react-hooks', usageCount: 289, updatedAt: '2026-12-12' },
    { id: 'RES-3', title: 'HR Interview Playbook', type: 'Presentation', course: 'All', topic: 'Behavioral', url: 'https://example.com/hr-slides.pptx', usageCount: 410, updatedAt: '2026-12-05' },
  ],
  interviews: [
    { id: 'INT-1', student: 'Aarav Sharma', trainer: 'Dr. Kavita Rao', type: 'Technical', date: '2026-12-16 10:30', meetingLink: 'https://meet.careerprep.edu/int-1', score: 4.5, feedback: 'Strong DSA & system design clarity.', status: 'Completed' },
    { id: 'INT-2', student: 'Priya Nair', trainer: 'Rahul Mehta', type: 'HR', date: '2026-12-17 12:00', meetingLink: 'https://meet.careerprep.edu/int-2', score: null, feedback: '', status: 'Scheduled' },
    { id: 'INT-3', student: 'Rohan Verma', trainer: 'Dr. Kavita Rao', type: 'General', date: '2026-12-18 15:00', meetingLink: 'https://meet.careerprep.edu/int-3', score: null, feedback: '', status: 'Scheduled' },
  ],
  resumes: [
    { id: 'RSM-1', studentId: 'STU-001', student: 'Aarav Sharma', email: 'aarav@careerprep.edu', phone: '+91 98765 43210', course: 'Full Stack', batch: 'FS-2026-A', trainer: 'Rahul Mehta', atsScore: 88, status: 'Approved', feedback: 'Well-structured projects and quantified metrics.', fileName: 'Aarav_Sharma_Resume.pdf', submittedAt: '2026-12-12', versions: ['v1 (Dec 08)', 'v2 (Dec 12)'] },
    { id: 'RSM-2', studentId: 'STU-002', student: 'Priya Nair', email: 'priya@careerprep.edu', phone: '+91 98234 56789', course: 'Data Analytics', batch: 'DA-2026-A', trainer: 'Anjali Deshmukh', atsScore: 74, status: 'Pending', feedback: 'Awaiting trainer review.', fileName: 'Priya_Nair_Resume.pdf', submittedAt: '2026-12-14', versions: ['v1 (Dec 14)'] },
    { id: 'RSM-3', studentId: 'STU-003', student: 'Rohan Verma', email: 'rohan@careerprep.edu', phone: '+91 97654 11223', course: 'Python', batch: 'PY-2026-B', trainer: 'Dr. Kavita Rao', atsScore: 59, status: 'Needs Improvement', feedback: 'Add GitHub links and 2 Python projects.', fileName: 'Rohan_Verma_Resume.pdf', submittedAt: '2026-12-15', versions: ['v1 (Dec 15)'] },
  ],
  jobs: [
    { id: 'JOB-1', company: 'TCS Digital', role: 'Software Engineer', skills: 'Python, SQL, DSA', eligibility: 'CGPA >= 7.0', salary: '7.5 LPA', location: 'Bengaluru', deadline: '2026-12-25', vacancies: 25, status: 'Open' },
    { id: 'JOB-2', company: 'Infosys', role: 'Systems Engineer', skills: 'Java, OOPS, Aptitude', eligibility: 'CGPA >= 6.5', salary: '5.5 LPA', location: 'Pune / Hyderabad', deadline: '2026-12-28', vacancies: 40, status: 'Open' },
    { id: 'JOB-3', company: 'Zoho Corp', role: 'Full Stack Developer', skills: 'React, Node.js, MongoDB', eligibility: 'No active backlogs', salary: '8.4 LPA', location: 'Chennai', deadline: '2026-12-22', vacancies: 12, status: 'Interviewing' },
  ],
  applications: [
    { id: 'APP-1', student: 'Aarav Sharma', company: 'TCS Digital', role: 'Software Engineer', status: 'Shortlisted', interviewDate: '2026-12-21', recruiterFeedback: 'Cleared online coding round.' },
    { id: 'APP-2', student: 'Karthik Reddy', company: 'Zoho Corp', role: 'Full Stack Developer', status: 'Selected', interviewDate: '2026-12-10', recruiterFeedback: 'Strong React & backend architecture.' },
    { id: 'APP-3', student: 'Rohan Verma', company: 'Infosys', role: 'Systems Engineer', status: 'Rejected', interviewDate: '2026-12-08', recruiterFeedback: 'Needs improvement in aptitude.' },
  ],
  announcements: [
    { id: 'ANN-1', title: 'TCS Digital Drive Registration Open', message: 'Eligible final-year students can apply before Dec 25.', audience: 'Students', date: '2026-12-15', status: 'Sent' },
    { id: 'ANN-2', title: 'Mock Interview Batch #12 Schedule', message: 'Trainers please update evaluation scores by Friday.', audience: 'Trainers', date: '2026-12-13', status: 'Sent' },
  ],
  notifications: [
    { id: 'NOT-1', title: '14 new resumes awaiting approval', target: 'Admin', time: '20 mins ago', read: false },
    { id: 'NOT-2', title: 'DSA Mock 4 scheduled for Dec 18', target: 'All', time: '2 hours ago', read: true },
  ],
  roles: [
    { id: 'ROL-1', role: 'Admin', users: 3, permissions: { manageUsers: true, manageCourses: true, manageQuestions: true, publishJobs: true, viewReports: true, editSettings: true } },
    { id: 'ROL-2', role: 'Trainer', users: 25, permissions: { manageUsers: false, manageCourses: true, manageQuestions: true, publishJobs: false, viewReports: true, editSettings: false } },
    { id: 'ROL-3', role: 'Student', users: 500, permissions: { manageUsers: false, manageCourses: false, manageQuestions: false, publishJobs: false, viewReports: false, editSettings: false } },
  ],
  settings: {
    institutionName: 'CAREERPREP Institute',
    readinessThreshold: 70,
    allowNegativeMarking: true,
    emailNotifications: true,
  },
  auditLogs: [
    { id: 'LOG-1', user: 'Admin', action: 'Approved resume for Aarav Sharma', module: 'Resume Management', timestamp: '2026-12-16 17:10' },
    { id: 'LOG-2', user: 'Dr. Kavita Rao', action: 'Added 25 Python MCQs', module: 'Question Bank', timestamp: '2026-12-16 16:45' },
    { id: 'LOG-3', user: 'Admin', action: 'Published TCS Digital job drive', module: 'Job Opportunities', timestamp: '2026-12-16 15:20' },
  ],
};
