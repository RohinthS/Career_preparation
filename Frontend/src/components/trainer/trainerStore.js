export const INITIAL_TRAINER_STATE = {
  batches: ['PY-2026-A', 'PY-2026-B', 'FS-2026-A'],
  courses: [
    {
      id: 'CRS-PY',
      name: 'Python & DSA',
      batches: ['PY-2026-A', 'PY-2026-B'],
      syllabus: 'Core Python, Arrays & Strings, Recursion, OOP, Linked Lists & Trees',
      modules: [
        { id: 'MOD-1', title: 'Python Basics & Control Flow', materials: ['Slides.pdf', 'Intro_Video.mp4'], linkedAssessmentId: 'ASM-T1' },
        { id: 'MOD-2', title: 'Python Arrays & Strings', materials: ['Arrays_Guide.pdf', 'Coding_Lab.ipynb'], linkedAssessmentId: 'ASM-T2' },
        { id: 'MOD-3', title: 'Object-Oriented Programming', materials: ['OOP_Patterns.pdf', 'OOP_Demo.mp4'], linkedAssessmentId: 'ASM-T3' },
      ],
    },
    {
      id: 'CRS-FS',
      name: 'Full Stack Development',
      batches: ['FS-2026-A'],
      syllabus: 'React Hooks, State Management, Node.js REST APIs, System Design',
      modules: [
        { id: 'MOD-4', title: 'React Hooks & State', materials: ['Hooks_Cheatsheet.pdf', 'Hooks_Lab.mp4'], linkedAssessmentId: 'ASM-T4' },
      ],
    },
  ],
  // Batch-independent module completion: { [batchId]: { [moduleId]: boolean } }
  batchModuleCompletion: {
    'PY-2026-A': { 'MOD-1': true, 'MOD-2': true, 'MOD-3': false },
    'PY-2026-B': { 'MOD-1': true, 'MOD-2': false, 'MOD-3': false },
    'FS-2026-A': { 'MOD-4': true },
  },
  students: [
    { id: 'STU-01', name: 'Aarav Sharma', batch: 'PY-2026-A', course: 'Python & DSA', attendance: 94, progress: 88, averageScore: 85, status: 'Excellent', email: 'aarav.sharma@careerprep.edu', phone: '+91 98765 43210', college: 'B.Tech CSE (8.6 CGPA)', trainer: 'Dr. Kavita Rao', scores: { aptitude: 82, technical: 88, hr: 85 }, assessmentHistory: [{ title: 'Python Arrays & Lists', date: '2026-12-10', score: '88%', status: 'Passed' }], weakTopics: ['Dynamic Programming'], resumeReview: { status: 'Approved', notes: 'Strong project section.' }, mockInterviewRatings: { technical: 4.5, communication: 4.2, problemSolving: 4.4 }, trainerFeedback: 'Ready for Tier-1 drives.', recommendedActivities: ['Complete 5 DP medium problems'] },
    { id: 'STU-02', name: 'Priya Nair', batch: 'PY-2026-B', course: 'Python & DSA', attendance: 86, progress: 64, averageScore: 62, status: 'Average', email: 'priya.nair@careerprep.edu', phone: '+91 98234 56789', college: 'B.Tech IT (7.8 CGPA)', trainer: 'Dr. Kavita Rao', scores: { aptitude: 68, technical: 58, hr: 74 }, assessmentHistory: [{ title: 'Python Basics', date: '2026-12-05', score: '62%', status: 'Passed' }], weakTopics: ['Python Arrays', 'OOP'], resumeReview: { status: 'Pending Review', notes: 'Clarify internship tasks.' }, mockInterviewRatings: { technical: 3.1, communication: 3.8, problemSolving: 3.0 }, trainerFeedback: 'Needs focused OOP practice.', recommendedActivities: ['Revise OOP module'] },
    { id: 'STU-03', name: 'Rohan Verma', batch: 'FS-2026-A', course: 'Full Stack Development', attendance: 71, progress: 48, averageScore: 45, status: 'At Risk', email: 'rohan.verma@careerprep.edu', phone: '+91 97654 11223', college: 'B.E. ECE (7.1 CGPA)', trainer: 'Dr. Kavita Rao', scores: { aptitude: 50, technical: 41, hr: 60 }, assessmentHistory: [{ title: 'React Hooks Lab', date: '2026-12-12', score: '44%', status: 'Failed' }], weakTopics: ['Hooks', 'Async JS'], resumeReview: { status: 'Needs Revision', notes: 'Add 2 full-stack projects.' }, mockInterviewRatings: { technical: 2.4, communication: 3.2, problemSolving: 2.5 }, trainerFeedback: 'Requires 1-on-1 mentoring.', recommendedActivities: ['Attend remedial session'] },
    { id: 'STU-04', name: 'Sneha Iyer', batch: 'PY-2026-A', course: 'Python & DSA', attendance: 92, progress: 82, averageScore: 81, status: 'Good', email: 'sneha.iyer@careerprep.edu', phone: '+91 98111 22334', college: 'B.Tech CSE (8.4 CGPA)', trainer: 'Dr. Kavita Rao', scores: { aptitude: 80, technical: 83, hr: 80 }, assessmentHistory: [{ title: 'Python Arrays & Lists', date: '2026-12-10', score: '81%', status: 'Passed' }], weakTopics: ['Recursion'], resumeReview: { status: 'Approved', notes: 'Clean formatting.' }, mockInterviewRatings: { technical: 4.1, communication: 4.3, problemSolving: 4.0 }, trainerFeedback: 'Consistent progress.', recommendedActivities: ['Practice recursion trees'] },
  ],
  questions: [
    { id: 'TQ-1', category: 'Technical', type: 'Single-Correct MCQ', difficulty: 'Medium', text: 'What is the time complexity of binary search on a sorted array?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 'O(log n)' },
    { id: 'TQ-2', category: 'Technical', type: 'Find the Output', difficulty: 'Easy', text: 'What is the output of len("CareerPrep"[::2])?', options: ['5', '4', '6', '10'], answer: '5' },
    { id: 'TQ-3', category: 'Aptitude', type: 'Single-Correct MCQ', difficulty: 'Hard', text: 'A train 150m long passes a pole in 15s. What is its speed in km/hr?', options: ['36', '40', '45', '54'], answer: '36' },
  ],
  activities: [
    { id: 'ACT-1', title: 'Python Arrays Coding Exercise', type: 'Coding', batch: 'PY-2026-A', dueDate: '2026-12-19', submissions: 18, total: 22, status: 'Active' },
    { id: 'ACT-2', title: 'OOP Design Assignment', type: 'Assignment', batch: 'PY-2026-B', dueDate: '2026-12-21', submissions: 9, total: 16, status: 'Active' },
    { id: 'ACT-3', title: 'React State MCQ Practice', type: 'MCQ Practice', batch: 'FS-2026-A', dueDate: '2026-12-22', submissions: 10, total: 12, status: 'Active' },
  ],
  assessments: [
    { id: 'ASM-T1', title: 'Python Basics Assessment', course: 'Python & DSA', moduleId: 'MOD-1', duration: 45, totalMarks: 50, passMarks: 25, schedule: '2026-12-18 10:00', attemptsByBatch: { 'PY-2026-A': { attempts: 20, avgScore: 84 }, 'PY-2026-B': { attempts: 14, avgScore: 76 } } },
    { id: 'ASM-T2', title: 'Python Arrays & Strings Test', course: 'Python & DSA', moduleId: 'MOD-2', duration: 60, totalMarks: 100, passMarks: 40, schedule: '2026-12-20 11:00', attemptsByBatch: { 'PY-2026-A': { attempts: 18, avgScore: 79 }, 'PY-2026-B': { attempts: 0, avgScore: 0 } } },
    { id: 'ASM-T3', title: 'OOP Mastery Test', course: 'Python & DSA', moduleId: 'MOD-3', duration: 60, totalMarks: 100, passMarks: 45, schedule: '2026-12-23 14:00', attemptsByBatch: { 'PY-2026-A': { attempts: 0, avgScore: 0 }, 'PY-2026-B': { attempts: 0, avgScore: 0 } } },
    { id: 'ASM-T4', title: 'React Hooks & State Test', course: 'Full Stack Development', moduleId: 'MOD-4', duration: 45, totalMarks: 50, passMarks: 25, schedule: '2026-12-21 15:00', attemptsByBatch: { 'FS-2026-A': { attempts: 10, avgScore: 74 } } },
  ],
  interviews: [
    { id: 'IV-1', student: 'Aarav Sharma', batch: 'PY-2026-A', date: '2026-12-17', time: '10:30 AM', type: 'Technical', interviewer: 'Dr. Kavita Rao', status: 'Completed', ratings: { technical: 4.5, communication: 4.2, problemSolving: 4.4 }, strengths: 'Clean code', weaknesses: 'Edge cases', recommendation: 'Recommended for Tier-1' },
    { id: 'IV-2', student: 'Priya Nair', batch: 'PY-2026-B', date: '2026-12-18', time: '12:00 PM', type: 'Technical + HR', interviewer: 'Dr. Kavita Rao', status: 'Scheduled', ratings: null, strengths: '', weaknesses: '', recommendation: '' },
    { id: 'IV-3', student: 'Rohan Verma', batch: 'FS-2026-A', date: '2026-12-19', time: '03:00 PM', type: 'Remedial Mock', interviewer: 'Dr. Kavita Rao', status: 'Pending Feedback', ratings: null, strengths: '', weaknesses: '', recommendation: '' },
  ],
  resumes: [
    { id: 'TR-1', student: 'Aarav Sharma', batch: 'PY-2026-A', fileName: 'Aarav_Sharma_Resume.pdf', score: 88, status: 'Approved', comments: 'Great project quantification.' },
    { id: 'TR-2', student: 'Priya Nair', batch: 'PY-2026-B', fileName: 'Priya_Nair_Resume.pdf', score: 72, status: 'Pending Review', comments: 'Clarify internship responsibilities.' },
    { id: 'TR-3', student: 'Rohan Verma', batch: 'FS-2026-A', fileName: 'Rohan_Verma_Resume.pdf', score: 58, status: 'Revision Requested', comments: 'Add GitHub links and 2 projects.' },
  ],
  notifications: [
    { id: 'TN-1', title: 'Priya Nair submitted resume for review', category: 'Resume', time: '15 mins ago', unread: true },
    { id: 'TN-2', title: 'Module 2 unlocked for PY-2026-A', category: 'Module', time: '1 hour ago', unread: true },
    { id: 'TN-3', title: 'Rohan Verma flagged as At-Risk (<50% avg)', category: 'Alert', time: '3 hours ago', unread: false },
  ],
};
