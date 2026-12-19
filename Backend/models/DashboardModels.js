import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  course: { type: String, required: true },
  prepLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  averageScore: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Pending', 'Placed'], default: 'Active' },
  registeredAt: { type: Date, default: Date.now },
});

const assessmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  course: { type: String, required: true },
  scheduledDate: { type: Date, required: true },
  assignedStudents: { type: Number, default: 0 },
  passed: { type: Number, default: 0 },
  failed: { type: Number, default: 0 },
  notAttempted: { type: Number, default: 0 },
});

const placementSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  applications: { type: Number, default: 0 },
  status: { type: String, enum: ['Open', 'Interviewing', 'Closed'], default: 'Open' },
  updatedAt: { type: Date, default: Date.now },
});

const activitySchema = new mongoose.Schema({
  user: { type: String, required: true },
  action: { type: String, required: true },
  timestamp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Student = mongoose.model('Student', studentSchema);
export const Assessment = mongoose.model('Assessment', assessmentSchema);
export const Placement = mongoose.model('Placement', placementSchema);
export const Activity = mongoose.model('Activity', activitySchema);
