import { useState } from 'react';
import { GraduationCap, Lock, Mail, ShieldCheck, UserCheck, User } from 'lucide-react';

export default function LoginPage({ onAdminLogin, onTrainerLogin, onStudentLogin }) {
  const [role, setRole] = useState('admin'); // 'admin' | 'trainer' | 'student'
  const [email, setEmail] = useState('admin@careerprep.edu');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setError('');
    if (nextRole === 'admin') {
      setEmail('admin@careerprep.edu');
      setPassword('admin123');
    } else if (nextRole === 'trainer') {
      setEmail('trainer@careerprep.edu');
      setPassword('trainer123');
    } else {
      setEmail('student@careerprep.edu');
      setPassword('student123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const endpoint =
      role === 'admin'
        ? '/api/admin/login'
        : role === 'trainer'
          ? '/api/trainer/login'
          : '/api/student/login';

    try {
      const apiBase = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Invalid credentials');
      } else if (role === 'admin') {
        onAdminLogin(data.admin);
      } else if (role === 'trainer') {
        onTrainerLogin(data.trainer);
      } else {
        onStudentLogin(data.student);
      }
    } catch {
      setError('Could not connect to backend server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoCreds =
    role === 'admin'
      ? 'admin@careerprep.edu / admin123'
      : role === 'trainer'
        ? 'trainer@careerprep.edu / trainer123'
        : 'student@careerprep.edu / student123';

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-slate-900 tracking-wide">CAREERPREP</div>
            <div className="text-xs font-semibold text-indigo-600 tracking-widest">PLACEMENT PORTAL</div>
          </div>
        </div>

        <h1 className="text-xl font-bold text-slate-900">Sign In</h1>
        <p className="text-sm text-slate-500 mt-1 mb-5">
          Select your role to access the CareerPrep dashboard.
        </p>

        {/* Role Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => handleRoleSwitch('admin')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              role === 'admin' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch('trainer')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              role === 'trainer' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Trainer
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch('student')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              role === 'student' ? 'bg-white text-sky-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Student
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-lg text-white text-sm font-semibold transition-colors disabled:opacity-60 ${
              role === 'admin'
                ? 'bg-indigo-600 hover:bg-indigo-700'
                : role === 'trainer'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {loading ? 'Signing in...' : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
          </button>
        </form>

        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
          Demo {role} credentials: <span className="font-mono font-semibold">{demoCreds}</span>
        </div>
      </div>
    </div>
  );
}
