import { useEffect, useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  Award,
  Briefcase,
  KeyRound,
  Eye,
  EyeOff,
  RefreshCw,
  Upload,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

const COURSE_TO_BATCHES = {
  'Full Stack': ['FS-2026-A', 'FS-2026-B'],
  Python: ['PY-2026-A', 'PY-2026-B'],
  Java: ['JV-2026-A', 'JV-2026-B'],
  'Data Analytics': ['DA-2026-A', 'DA-2026-B'],
};

function generateSecurePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let pwd = '';
  for (let i = 0; i < 12; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

export default function CreateTrainerModal({ open, onClose, existingTrainers = [], onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [qualification, setQualification] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experience, setExperience] = useState('5');
  const [skills, setSkills] = useState('Python, DSA, System Design');
  const [selectedCourses, setSelectedCourses] = useState(['Python']);
  const [selectedBatches, setSelectedBatches] = useState(['PY-2026-A']);
  const [password, setPassword] = useState(generateSecurePassword);
  const [showPassword, setShowPassword] = useState(false);
  const [sendActivation, setSendActivation] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName('');
      setEmail('');
      setPhone('');
      setDob('');
      setAvatarPreview('');
      setQualification('');
      setSpecialization('');
      setExperience('5');
      setSkills('Python, DSA, System Design');
      setSelectedCourses(['Python']);
      setSelectedBatches(['PY-2026-A']);
      setPassword(generateSecurePassword());
      setShowPassword(false);
      setSendActivation(true);
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const availableBatches = selectedCourses.flatMap((c) => COURSE_TO_BATCHES[c] || []);

  const toggleCourse = (c) => {
    const next = selectedCourses.includes(c)
      ? selectedCourses.filter((x) => x !== c)
      : [...selectedCourses, c];
    setSelectedCourses(next);
    const validBatches = next.flatMap((crs) => COURSE_TO_BATCHES[crs] || []);
    setSelectedBatches((prev) => prev.filter((b) => validBatches.includes(b)));
  };

  const toggleBatch = (b) => {
    setSelectedBatches((prev) => (prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !qualification.trim() || !specialization.trim()) {
      setError('Please fill in all mandatory fields (Name, Email, Phone, Qualification, Specialization).');
      return;
    }
    if (selectedCourses.length === 0 || selectedBatches.length === 0) {
      setError('Please assign at least one course and one batch.');
      return;
    }
    if (existingTrainers.some((t) => t.email?.toLowerCase() === email.trim().toLowerCase())) {
      setError(`A trainer with email "${email.trim()}" already exists.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/trainers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          dob,
          qualification: qualification.trim(),
          specialization: specialization.trim(),
          experience: Number(experience) || 0,
          skills,
          courses: selectedCourses,
          batches: selectedBatches,
          password,
          assignedStudents: selectedBatches.length * 18,
          evaluationsDone: 0,
          rating: 5.0,
          status: 'Active',
        }),
      });
      if (!res.ok) throw new Error('Failed to create trainer account');
      onCreated(`Trainer account created for ${name.trim()} (${email.trim()})`);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create trainer');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto">
        <div className="bg-slate-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div>
            <h3 className="text-base font-bold">Create Trainer Account</h3>
            <p className="text-xs text-slate-400">Configure trainer profile, course/batch assignments, and login credentials</p>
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
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">1</span>
              <h4 className="text-sm font-bold text-slate-900">Personal Information</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trainer Full Name <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required placeholder="e.g. Dr. Kavita Rao" value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required type="email" placeholder="trainer@careerprep.edu" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-11 h-11 rounded-full object-cover border border-slate-200" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-400"><User className="w-5 h-5" /></div>
              )}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Profile Picture
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && setAvatarPreview(URL.createObjectURL(e.target.files[0]))} className="hidden" />
              </label>
            </div>
          </div>

          {/* 2. Professional Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">2</span>
              <h4 className="text-sm font-bold text-slate-900">Professional Information</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Qualification <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Award className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required placeholder="e.g. Ph.D. Computer Science" value={qualification} onChange={(e) => setQualification(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Specialization <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required placeholder="e.g. Python & DSA" value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
                <input type="number" min="0" value={experience} onChange={(e) => setExperience(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Skills</label>
                <input placeholder="Comma-separated skills" value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Assigned Courses <span className="text-rose-500">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(COURSE_TO_BATCHES).map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => toggleCourse(c)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedCourses.includes(c) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Assigned Batches <span className="text-rose-500">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {availableBatches.map((b) => (
                    <button
                      type="button"
                      key={b}
                      onClick={() => toggleBatch(b)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedBatches.includes(b) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Login Credentials */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">3</span>
              <h4 className="text-sm font-bold text-slate-900">Login Credentials</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Login ID (Auto-populated)</label>
                <input readOnly value={email || 'Auto-filled from Email'} className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600" />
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
                      className="w-full pl-9 pr-9 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              <input type="checkbox" checked={sendActivation} onChange={(e) => setSendActivation(e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500" />
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Send account activation email with login credentials
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-60">
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {submitting ? 'Creating...' : 'Create Trainer Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
