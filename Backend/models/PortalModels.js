import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: '' },
    role: { type: String, enum: ['MD', 'Admin', 'Trainer', 'Student'], default: 'Student' },
    course: { type: String, default: '' },
    batch: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Pending', 'Suspended', 'Deactivated'], default: 'Active' },
    attendance: { type: Number, default: 0 },
    avgScore: { type: Number, default: 0 },
    creditPoints: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const questionSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    type: { type: String, default: 'Single-Correct MCQ' },
    status: { type: String, enum: ['Draft', 'Pending Approval', 'Approved / Published'], default: 'Pending Approval' },
    text: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: String, default: '' },
    explanation: { type: String, default: '' },
    marks: { type: Number, default: 2 },
    createdBy: { type: String, default: 'Trainer' },
  },
  { timestamps: true }
);

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, default: 'Module Test' },
    batch: { type: String, default: 'All' },
    durationMinutes: { type: Number, default: 45 },
    passingMarks: { type: Number, default: 20 },
    creditPoints: { type: Number, default: 10 },
    scheduledStart: { type: Date },
    scheduledEnd: { type: Date },
    status: { type: String, enum: ['Draft', 'Upcoming', 'Live', 'Needs Grading', 'Completed'], default: 'Upcoming' },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  },
  { timestamps: true }
);

const jobOpportunitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    employmentType: { type: String, default: 'Full-Time' },
    workMode: { type: String, default: 'On-Site' },
    location: { type: String, default: '' },
    compensation: { type: String, default: '' },
    openings: { type: Number, default: 1 },
    deadline: { type: Date },
    eligibleBatches: [{ type: String }],
    minCredits: { type: Number, default: 0 },
    minAttendance: { type: Number, default: 75 },
    skills: [{ type: String }],
    status: { type: String, enum: ['Draft', 'Open', 'Interviewing', 'Paused', 'Closed', 'Archived'], default: 'Open' },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobOpportunity', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stage: { type: String, enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'], default: 'Applied' },
    resumeUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const announcementSchema = new mongoose.Schema(
  {
    headline: { type: String, required: true },
    body: { type: String, required: true },
    category: { type: String, default: 'General' },
    priority: { type: String, enum: ['Normal', 'Important', 'Urgent'], default: 'Normal' },
    targetAudience: [{ type: String }],
    pinned: { type: Boolean, default: false },
    status: { type: String, enum: ['Draft', 'Scheduled', 'Published', 'Archived'], default: 'Published' },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

const mockInterviewSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    batch: { type: String, required: true },
    interviewType: { type: String, enum: ['Technical', 'HR', 'System Design'], default: 'Technical' },
    mode: { type: String, enum: ['Online', 'In-Person'], default: 'Online' },
    scheduledAt: { type: Date, required: true },
    meetingLinkOrVenue: { type: String, default: '' },
    status: { type: String, enum: ['Scheduled', 'Pending Feedback', 'Completed', 'No-Show', 'Cancelled'], default: 'Scheduled' },
    overallScore: { type: Number, default: 0 },
    feedback: { type: String, default: '' },
  },
  { timestamps: true }
);

const resumeReviewSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    batch: { type: String, required: true },
    fileName: { type: String, required: true },
    version: { type: String, default: 'v1.0' },
    score: { type: Number, default: 0 },
    status: { type: String, enum: ['Pending Review', 'Revisions Requested', 'Approved', 'Draft'], default: 'Pending Review' },
    strengths: { type: String, default: '' },
    suggestions: { type: String, default: '' },
  },
  { timestamps: true }
);

const auditLogSchema = new mongoose.Schema(
  {
    actorName: { type: String, default: 'System' },
    actorRole: { type: String, default: 'Admin' },
    module: { type: String, required: true },
    action: { type: String, required: true },
    targetRecord: { type: String, default: '' },
    previousValue: { type: String, default: '' },
    updatedValue: { type: String, default: '' },
    status: { type: String, enum: ['Success', 'Failed', 'Warning'], default: 'Success' },
    severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Question = mongoose.models.Question || mongoose.model('Question', questionSchema);
export const Assessment = mongoose.models.Assessment || mongoose.model('Assessment', assessmentSchema);
export const JobOpportunity = mongoose.models.JobOpportunity || mongoose.model('JobOpportunity', jobOpportunitySchema);
export const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);
export const Announcement = mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);
export const MockInterview = mongoose.models.MockInterview || mongoose.model('MockInterview', mockInterviewSchema);
export const ResumeReview = mongoose.models.ResumeReview || mongoose.model('ResumeReview', resumeReviewSchema);
export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

