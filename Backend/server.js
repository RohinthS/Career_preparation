import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { dashboardPrototypeData } from './data/seedData.js';
import { trainerPrototypeData } from './data/trainerData.js';
import { studentPrototypeData } from './data/studentData.js';
import adminRoutes from './routes/adminRoutes.js';
import { adminStore } from './data/adminPortalData.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'none (in-memory)' });
});

app.get('/api/dashboard/overview', (req, res) => {
  const filter = ['monthly', 'quarterly', 'yearly'].includes(req.query.regFilter)
    ? req.query.regFilter
    : 'monthly';

  res.json({
    ...dashboardPrototypeData,
    registrationSeries: dashboardPrototypeData.registrationOverview[filter],
    regFilter: filter,
    dataSource: 'in-memory',
  });
});

app.get('/api/students', (_req, res) => {
  res.json(dashboardPrototypeData.recentRegistrations);
});

app.get('/api/placements', (_req, res) => {
  res.json(dashboardPrototypeData.placementUpdates);
});

app.get('/api/assessments', (_req, res) => {
  res.json(dashboardPrototypeData.upcomingAssessments);
});

app.get('/api/activities', (_req, res) => {
  res.json(dashboardPrototypeData.recentActivities);
});

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (email === 'admin@careerprep.edu' && password === 'admin123') {
    return res.json({
      success: true,
      admin: { name: 'Admin', email: 'admin@careerprep.edu' },
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
});

app.post('/api/trainer/login', (req, res) => {
  const { email, password } = req.body || {};
  const found = adminStore.trainers.find(
    (t) => t.email === email && (t.password || 'trainer123') === password
  );
  if (found) {
    return res.json({ success: true, trainer: found });
  }
  if (email === 'trainer@careerprep.edu' && password === 'trainer123') {
    return res.json({
      success: true,
      trainer: trainerPrototypeData.trainer,
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid trainer credentials' });
});

app.post('/api/trainer/change-password', (req, res) => {
  const { email, currentPassword, newPassword } = req.body || {};
  const trainer = adminStore.trainers.find((t) => t.email === email);
  if (trainer) {
    if ((trainer.password || 'trainer123') !== currentPassword) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    trainer.password = newPassword;
    return res.json({ success: true, message: 'Password updated successfully' });
  }
  if (email === 'trainer@careerprep.edu' && currentPassword === 'trainer123') {
    return res.json({ success: true, message: 'Password updated successfully' });
  }
  return res.status(404).json({ success: false, message: 'Trainer account not found' });
});

app.put('/api/trainer/profile', (req, res) => {
  const { email, name, phone, dob, qualification, specialization, experience, skills } = req.body || {};
  const trainer = adminStore.trainers.find((t) => t.email === email);
  if (trainer) {
    Object.assign(trainer, { name, phone, dob, qualification, specialization, experience, skills });
    return res.json({ success: true, trainer, message: 'Profile updated successfully' });
  }
  return res.json({ success: true, trainer: req.body, message: 'Profile updated successfully' });
});

app.get('/api/trainer/dashboard', (req, res) => {
  const filter = ['weekly', 'monthly'].includes(req.query.progressFilter)
    ? req.query.progressFilter
    : 'weekly';

  res.json({
    ...trainerPrototypeData,
    progressSeries: trainerPrototypeData.progressOverTime[filter],
    progressFilter: filter,
  });
});

app.post('/api/student/login', (req, res) => {
  const { email, password } = req.body || {};
  const found = adminStore.students.find(
    (s) => s.email === email && (s.password || 'student123') === password
  );
  if (found) {
    return res.json({ success: true, student: found });
  }
  if (email === 'student@careerprep.edu' && password === 'student123') {
    return res.json({
      success: true,
      student: studentPrototypeData.student,
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid student credentials' });
});

app.get('/api/student/dashboard', (_req, res) => {
  res.json(studentPrototypeData);
});

connectDB().then((connected) => {
  app.listen(PORT, () => {
    console.log(`CareerPrep Backend running on http://localhost:${PORT} (${connected ? 'MongoDB connected' : 'in-memory fallback'})`);
  });
});
