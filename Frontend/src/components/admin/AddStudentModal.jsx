import { useEffect, useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  Layers,
  UserCheck,
  KeyRound,
  Eye,
  EyeOff,
  RefreshCw,
  Upload,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

const COURSE_BATCH_MENTOR_MAP = {
  'Full Stack': [
    { batch: 'FS-2026-A', mentor: 'Rahul Mehta' },
    { batch: 'FS-2026-B', mentor: 'Dr. Kavita Rao' },
  ],
  Python: [
    { batch: 'PY-2026-A', mentor: 'Dr. Kavita Rao' },
    { batch: 'PY-2026-B', mentor: 'Dr. Kavita Rao' },
  ],
  Java: [
    { batch: 'JV-2026-A', mentor: 'Rahul Mehta' },
    { batch: 'JV-2026-B', mentor: 'Anjali Deshmukh' },
  ],
  'Data Analytics': [
    { batch: 'DA-2026-A', mentor: 'Anjali Deshmukh' },
    { batch: 'DA-2026-B', mentor: 'Anjali Deshmukh' },
  ],
};

function generateStudentId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `STU-2026-${num}`;
}

function generateSecurePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let pwd = '';
  for (let i = 0; i < 12; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

export default function AddStudentModal({ open, onClose, existingStudents = [], onCreated }) {
  const [studentId, setStudentId] = useState(generateStudentId);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [course, setCourse] = useState('Full Stack');
  const [batch, setBatch] = useState('FS-2026-A');
  const [mentor, setMentor] = useState('Rahul Mehta');
  const [password, setPassword] = useState(generateSecurePassword);
  const [showPassword, setShowPassword] = useState(false);
  const [sendActivation, setSendActivation] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setStudentId(generateStudentId());
      setName('');
      setEmail('');
      setPhone('');
      setDob('');
      setAvatarPreview('');
      setCourse('Full Stack');
      setBatch('FS-2026-A');
      setMentor('Rahul Mehta');
      setPassword(generateSecurePassword());
      setShowPassword(false);
      setSendActivation(true);
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const availableBatches = COURSE_BATCH_MENTOR_MAP[course] || [];

  const handleCourseChange = (nextCourse) => {
    setCourse(nextCourse);
    const first = (COURSE_BATCH_MENTOR_MAP[nextCourse] || [])[0];
    setBatch(first?.batch || '');
    setMentor(first?.mentor || '');
  };

  const handleBatchChange = (nextBatch) => {
    setBatch(nextBatch);
    const found = availableBatches.find((b) => b.batch === nextBatch);
    setMentor(found?.mentor || '');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !course || !batch) {
      setError('Please fill in all mandatory fields (Full Name, Email, Phone, Course, Batch).');
      return;
    }

    const duplicate = existingStudents.some(
      (s) => s.email?.toLowerCase() === email.trim().toLowerCase()
    );
    if (duplicate) {
      setError(`A student with email "${email.trim()}" already exists.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: studentId,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          dob,
          course,
          batch,
          mentor,
          password,
          sendActivationEmail: sendActivation,
          attendance: 100,
          avgScore: 0,
          prepProgress: 0,
          placementStatus: 'Active',
          active: true,
          registeredAt: new Date().toISOString().slice(0, 10),
        }),
      });
      if (!res.ok) throw new Error('Failed to create student');
      onCreated(`Student ${name.trim()} (${studentId}) created successfully${sendActivation ? ' & activation email queued' : ''}.`);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create student');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto">
        {/* Dark Navy Header */}
        <div className="bg-slate-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div>
            <h3 className="text-base font-bold">Register New Student</h3>
            <p className="text-xs text-slate-400">Create student profile, assign course/batch, and generate login credentials</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* 1. Personal Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">1</span>
              <h4 className="text-sm font-bold text-slate-900">Personal Information</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required placeholder="e.g. Aarav Sharma" value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required type="email" placeholder="student@careerprep.edu" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Profile preview" className="w-11 h-11 rounded-full object-cover border border-slate-200" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-400"><User className="w-5 h-5" /></div>
              )}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Profile Picture (Optional)
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
          </div>

          {/* 2. Academic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">2</span>
              <h4 className="text-sm font-bold text-slate-900">Academic Information</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student ID (Auto-generated)</label>
                <input readOnly value={studentId} className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Course Selection <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <select value={course} onChange={(e) => handleCourseChange(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    {Object.keys(COURSE_BATCH_MENTOR_MAP).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Batch Selection <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <select value={batch} onChange={(e) => handleBatchChange(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    {availableBatches.map((b) => <option key={b.batch} value={b.batch}>{b.batch}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Mentor (Auto-assigned)</label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-emerald-600 absolute left-3 top-2.5" />
                  <input readOnly value={mentor} className="w-full pl-9 pr-3 py-2 text-sm bg-emerald-50/50 border border-emerald-200 rounded-lg text-slate-800 font-medium" />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Login Credentials */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">3</span>
              <h4 className="text-sm font-bold text-slate-900">Login Credentials</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Login Email</label>
                <input readOnly value={email || 'Auto-filled from Email Address'} className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Temporary Password</label>
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-9 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button type="button" onClick={() => setPassword(generateSecurePassword())} title="Regenerate" className="px-2.5 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-600">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input type="checkbox" checked={sendActivation} onChange={(e) => setSendActivation(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" />
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Send account activation email with login credentials to student
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60">
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {submitting ? 'Creating...' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
