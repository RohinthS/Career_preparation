import express from 'express';
import mongoose from 'mongoose';
import { adminStore } from '../data/adminPortalData.js';
import { User, AuditLog } from '../models/PortalModels.js';

const router = express.Router();

function makeId(prefix) {
  return `${prefix}-${Date.now().toString().slice(-4)}`;
}

function logAudit(user, action, module) {
  adminStore.auditLogs.unshift({
    id: makeId('LOG'),
    user,
    action,
    module,
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });
}

// Generic CRUD helper for flat collections
function registerCrud(path, key, prefix, moduleName) {
  router.get(path, (_req, res) => res.json(adminStore[key]));

  router.post(path, async (req, res) => {
    const item = { id: makeId(prefix), ...req.body };
    adminStore[key].unshift(item);
    logAudit('Admin', `Created ${moduleName} (${item.id})`, moduleName);

    if (key === 'students' && mongoose.connection.readyState === 1) {
      try {
        await User.create({
          name: item.name || 'Student',
          email: (item.email || `${item.id.toLowerCase()}@careerprep.edu`).toLowerCase(),
          passwordHash: item.password || 'student123',
          role: 'Student',
          course: item.course || '',
          batch: item.batch || '',
          status: item.status || 'Active',
          attendance: Number(item.attendance) || 0,
          avgScore: Number(item.avgScore) || 0,
          creditPoints: Number(item.creditPoints) || 0,
        });
        await AuditLog.create({
          actorName: 'Admin',
          actorRole: 'Admin',
          module: 'Students',
          action: `Created Student (${item.email || item.name})`,
          targetRecord: item.name || item.id,
          status: 'Success',
          severity: 'Low',
        });
      } catch (err) {
        console.warn('MongoDB student save skipped:', err.message);
      }
    }

    res.status(201).json(item);
  });

  router.put(`${path}/:id`, (req, res) => {
    const idx = adminStore[key].findIndex((i) => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    adminStore[key][idx] = { ...adminStore[key][idx], ...req.body };
    logAudit('Admin', `Updated ${moduleName} (${req.params.id})`, moduleName);
    res.json(adminStore[key][idx]);
  });

  router.delete(`${path}/:id`, (req, res) => {
    adminStore[key] = adminStore[key].filter((i) => i.id !== req.params.id);
    logAudit('Admin', `Deleted ${moduleName} (${req.params.id})`, moduleName);
    res.json({ success: true });
  });
}

registerCrud('/students', 'students', 'STU', 'Students');
registerCrud('/trainers', 'trainers', 'TR', 'Trainers');
registerCrud('/courses', 'courses', 'CRS', 'Courses & Subjects');
registerCrud('/questions', 'questions', 'Q', 'Question Bank');
registerCrud('/assessments', 'assessments', 'ASM', 'Assessments');
registerCrud('/resources', 'resources', 'RES', 'Learning Resources');
registerCrud('/interviews', 'interviews', 'INT', 'Mock Interviews');
registerCrud('/resumes', 'resumes', 'RSM', 'Resume Management');
registerCrud('/jobs', 'jobs', 'JOB', 'Job Opportunities');
registerCrud('/applications', 'applications', 'APP', 'Applications');
registerCrud('/announcements', 'announcements', 'ANN', 'Announcements');
registerCrud('/notifications', 'notifications', 'NOT', 'Notifications');
registerCrud('/roles', 'roles', 'ROL', 'User Roles & Permissions');

// Bulk import students (Excel/CSV)
router.post('/students/bulk-import', (req, res) => {
  const rows = Array.isArray(req.body.students) ? req.body.students : [];
  const added = rows.map((r) => ({
    id: makeId('STU'),
    name: r.name || 'Imported Student',
    email: r.email || `student${Math.floor(Math.random() * 1000)}@careerprep.edu`,
    course: r.course || 'Full Stack',
    batch: r.batch || 'FS-2026-A',
    attendance: Number(r.attendance ?? 85),
    avgScore: Number(r.avgScore ?? 75),
    prepProgress: Number(r.prepProgress ?? 70),
    placementStatus: 'Active',
    active: true,
    registeredAt: new Date().toISOString().slice(0, 10),
  }));
  adminStore.students.unshift(...added);
  logAudit('Admin', `Bulk imported ${added.length} students`, 'Students');
  res.status(201).json({ imported: added.length, students: added });
});

// AI Generate question (prototype)
router.post('/questions/ai-generate', (req, res) => {
  const { category = 'Technical', subject = 'Python', topic = 'Arrays', difficulty = 'Medium' } = req.body || {};
  const generated = {
    id: makeId('Q'),
    category,
    subject,
    topic,
    subtopic: 'AI Generated',
    type: 'Single-Correct MCQ',
    difficulty,
    marks: 3,
    negativeMarks: 0.5,
    text: `[AI Generated] Which ${subject} concept best optimizes ${topic} lookup time?`,
    options: ['Hash Map / Dictionary', 'Nested Loop', 'Bubble Sort', 'Linear Scan'],
    correctAnswer: 'Hash Map / Dictionary',
    explanation: 'Hash-based lookup provides O(1) average time complexity.',
    tags: [subject.toLowerCase(), 'ai-generated'],
    status: 'Active',
  };
  adminStore.questions.unshift(generated);
  logAudit('Admin', `AI generated question (${generated.id})`, 'Question Bank');
  res.status(201).json(generated);
});

// Settings & Audit Logs
router.get('/settings', (_req, res) => res.json(adminStore.settings));
router.put('/settings', (req, res) => {
  adminStore.settings = { ...adminStore.settings, ...req.body };
  logAudit('Admin', 'Updated system settings', 'Settings');
  res.json(adminStore.settings);
});

router.get('/audit-logs', (_req, res) => res.json(adminStore.auditLogs));

router.post('/interviews/schedule-and-send', (req, res) => {
  const { student, studentEmail, trainer = 'Dr. Kavita Rao', type = 'Technical', date, time, meetingLink, purpose } = req.body || {};
  const interview = {
    id: makeId('INT'),
    student,
    studentEmail,
    trainer,
    type,
    date: `${date} ${time}`.trim(),
    meetingLink,
    purpose,
    score: null,
    feedback: '',
    status: 'Scheduled',
    emailSent: true,
  };
  adminStore.interviews.unshift(interview);
  adminStore.notifications.unshift({
    id: makeId('NOT'),
    title: `Mock interview invite sent to ${student} (${studentEmail})`,
    target: student,
    time: 'Just now',
    read: false,
  });
  logAudit('Admin', `Scheduled mock interview & sent invite to ${studentEmail}`, 'Mock Interviews');
  res.status(201).json({
    success: true,
    interview,
    message: `Meeting invite sent to ${studentEmail}`,
  });
});

router.post('/jobs/apply', (req, res) => {
  const { jobId, student = 'Aarav Sharma', course = 'Full Stack', resumeFileName = 'Student_Resume.pdf' } = req.body || {};
  const job = adminStore.jobs.find((j) => j.id === jobId) || adminStore.jobs[0];
  const application = {
    id: makeId('APP'),
    student,
    company: job?.company || 'Company',
    role: job?.role || 'Software Engineer',
    status: 'Applied',
    interviewDate: 'TBD',
    recruiterFeedback: 'Application & resume submitted.',
  };
  adminStore.applications.unshift(application);

  const resume = {
    id: makeId('RSM'),
    student,
    course,
    atsScore: 82,
    status: 'Pending',
    feedback: `Submitted for ${job?.company || 'job'} (${job?.role || 'role'})`,
    fileName: resumeFileName,
    submittedAt: new Date().toISOString().slice(0, 10),
  };
  adminStore.resumes.unshift(resume);

  logAudit(student, `Applied to ${application.company} (${application.role}) & submitted resume`, 'Applications');
  res.status(201).json({ success: true, application, resume });
});

router.get('/reports', (_req, res) => {
  res.json({
    totalStudents: adminStore.students.length,
    totalTrainers: adminStore.trainers.length,
    totalQuestions: adminStore.questions.length,
    totalAssessments: adminStore.assessments.length,
    totalJobs: adminStore.jobs.length,
    totalApplications: adminStore.applications.length,
  });
});

export default router;
