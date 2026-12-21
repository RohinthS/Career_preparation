import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import {
  User,
  Question,
  Assessment,
  JobOpportunity,
  Announcement,
  MockInterview,
  ResumeReview,
  AuditLog,
} from './models/PortalModels.js';

dotenv.config();

async function seed() {
  const connected = await connectDB();
  if (!connected) {
    console.error('Cannot seed: MongoDB is not running or MONGO_URI is invalid.');
    process.exit(1);
  }

  if ((await User.countDocuments()) === 0) {
    await User.insertMany([
      { name: 'Aarav Sharma', email: 'aarav@careerprep.edu', role: 'Student', course: 'Full Stack', batch: 'FS-2026-A', status: 'Active', attendance: 92, avgScore: 85, creditPoints: 120 },
      { name: 'Priya Nair', email: 'priya@careerprep.edu', role: 'Student', course: 'Python', batch: 'PY-2026-A', status: 'Active', attendance: 88, avgScore: 81, creditPoints: 110 },
      { name: 'Karthik Rao', email: 'karthik@careerprep.edu', role: 'Trainer', course: 'Python', batch: 'PY-2026-A', status: 'Active' },
      { name: 'Admin User', email: 'admin@careerprep.edu', role: 'Admin', status: 'Active' },
    ]);
  }

  if ((await Question.countDocuments()) === 0) {
    await Question.insertMany([
      {
        category: 'Aptitude & Reasoning',
        subject: 'Quantitative',
        topic: 'Percentages',
        difficulty: 'Easy',
        type: 'Single-Correct MCQ',
        status: 'Approved / Published',
        text: 'If the price of a product increases by 20% and then decreases by 20%, what is the net percentage change?',
        options: ['0% (No change)', '4% decrease', '4% increase', '2% decrease'],
        correctAnswer: '4% decrease',
        explanation: 'Net change = -(20 * 20) / 100 = -4% (4% decrease).',
        marks: 2,
      },
      {
        category: 'Technical Prep',
        subject: 'Python',
        topic: 'Arrays',
        difficulty: 'Medium',
        type: 'Single-Correct MCQ',
        status: 'Approved / Published',
        text: 'What is the average time complexity of searching for an element in a Python dictionary?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctAnswer: 'O(1)',
        explanation: 'Python dictionaries use hash tables, giving O(1) average-case lookup.',
        marks: 2,
      },
    ]);
  }

  if ((await Assessment.countDocuments()) === 0) {
    await Assessment.insertMany([
      { title: 'Python Fundamentals Qualifier', type: 'Module Test', batch: 'PY-2026-A', durationMinutes: 45, passingMarks: 20, creditPoints: 10, status: 'Live' },
      { title: 'Full Stack Sprint #2', type: 'Coding Exam', batch: 'FS-2026-A', durationMinutes: 60, passingMarks: 30, creditPoints: 15, status: 'Upcoming' },
    ]);
  }

  if ((await JobOpportunity.countDocuments()) === 0) {
    await JobOpportunity.insertMany([
      { title: 'Software Engineer', company: 'Zoho Corp', employmentType: 'Full-Time', workMode: 'On-Site', location: 'Chennai', compensation: '8.5 LPA', openings: 12, eligibleBatches: ['FS-2026-A', 'PY-2026-A'], minCredits: 80, minAttendance: 75, skills: ['JavaScript', 'React', 'SQL'], status: 'Open', pinned: true },
      { title: 'Backend Developer Intern', company: 'Freshworks', employmentType: 'Internship', workMode: 'Hybrid', location: 'Chennai', compensation: '35,000 / mo', openings: 6, eligibleBatches: ['PY-2026-A'], minCredits: 70, minAttendance: 75, skills: ['Python', 'REST API', 'MongoDB'], status: 'Open', pinned: false },
    ]);
  }

  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.insertMany([
      { headline: 'Zoho Corp Campus Drive Registration Open', body: 'Eligible students with >= 80 credits can apply before Friday 6:00 PM.', category: 'Placement', priority: 'Important', targetAudience: ['All Students'], pinned: true, status: 'Published' },
    ]);
  }

  if ((await MockInterview.countDocuments()) === 0) {
    await MockInterview.insertMany([
      { studentName: 'Aarav Sharma', batch: 'FS-2026-A', interviewType: 'Technical', mode: 'Online', scheduledAt: new Date(Date.now() + 86400000), meetingLinkOrVenue: 'https://meet.google.com/abc-defg-hij', status: 'Scheduled' },
    ]);
  }

  if ((await ResumeReview.countDocuments()) === 0) {
    await ResumeReview.insertMany([
      { studentName: 'Aarav Sharma', batch: 'FS-2026-A', fileName: 'Aarav_Sharma_Resume_v2.pdf', version: 'v2.0', score: 86, status: 'Approved', strengths: 'Strong MERN projects and quantified impact.', suggestions: 'Add GitHub links for capstone.' },
    ]);
  }

  await AuditLog.create({
    actorName: 'System',
    actorRole: 'Admin',
    module: 'Database',
    action: 'Seeded Initial Data',
    targetRecord: 'careerprep',
    status: 'Success',
    severity: 'Low',
  });

  console.log('Database seeded successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
