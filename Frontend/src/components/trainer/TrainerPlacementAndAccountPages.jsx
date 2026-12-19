import { useState } from 'react';
import { Calendar, List, Check, X, Download, Bell } from 'lucide-react';

export function MockSchedulePage({ interviews, selectedBatch }) {
  const [view, setView] = useState('list');
  const list = selectedBatch === 'All' ? interviews : interviews.filter((i) => i.batch === selectedBatch);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Mock Interview Schedule</h2>
          <p className="text-xs text-slate-500">Calendar and list views for assigned mock interviews.</p>
        </div>
        <div className="inline-flex rounded-lg bg-slate-200 p-0.5 text-xs">
          <button onClick={() => setView('list')} className={`px-3 py-1 rounded-md inline-flex items-center gap-1 ${view === 'list' ? 'bg-white font-semibold' : ''}`}><List className="w-3.5 h-3.5" /> List</button>
          <button onClick={() => setView('calendar')} className={`px-3 py-1 rounded-md inline-flex items-center gap-1 ${view === 'calendar' ? 'bg-white font-semibold' : ''}`}><Calendar className="w-3.5 h-3.5" /> Calendar</button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Date &amp; Time</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((i) => (
                <tr key={i.id}><td className="px-4 py-3 font-semibold">{i.student}</td><td className="px-4 py-3">{i.batch}</td><td className="px-4 py-3">{i.date} • {i.time}</td><td className="px-4 py-3">{i.type}</td><td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700">{i.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {list.map((i) => (
            <div key={i.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-1">
              <div className="text-xs font-bold text-emerald-600">{i.date} • {i.time}</div>
              <div className="font-semibold text-slate-900">{i.student}</div>
              <div className="text-xs text-slate-500">{i.type} ({i.batch})</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function InterviewFeedbackPage({ interviews, onSaveFeedback }) {
  const [selected, setSelected] = useState(interviews[0] || null);
  const [tech, setTech] = useState(4);
  const [comm, setComm] = useState(4);
  const [ps, setPs] = useState(4);
  const [rec, setRec] = useState('');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
        <h3 className="text-sm font-bold text-slate-900 mb-2">Select Interview</h3>
        {interviews.map((i) => (
          <button key={i.id} onClick={() => setSelected(i)} className={`w-full text-left p-3 rounded-lg border text-sm ${selected?.id === i.id ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-200'}`}>
            <div className="font-semibold">{i.student} ({i.batch})</div>
            <div className="text-xs text-slate-500">{i.date} • {i.status}</div>
          </button>
        ))}
      </div>
      {selected && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveFeedback(selected.id, { technical: tech, communication: comm, problemSolving: ps }, rec);
          }}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900">Evaluate: {selected.student}</h3>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div><label className="font-semibold">Technical (1-5)</label><input type="number" min="1" max="5" step="0.5" value={tech} onChange={(e) => setTech(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 border rounded" /></div>
            <div><label className="font-semibold">Communication</label><input type="number" min="1" max="5" step="0.5" value={comm} onChange={(e) => setComm(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 border rounded" /></div>
            <div><label className="font-semibold">Problem Solving</label><input type="number" min="1" max="5" step="0.5" value={ps} onChange={(e) => setPs(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 border rounded" /></div>
          </div>
          <textarea rows={3} placeholder="Strengths, weaknesses & recommendations..." value={rec} onChange={(e) => setRec(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Submit Feedback</button>
        </form>
      )}
    </div>
  );
}

export function ResumeReviewsPage({ resumes, onUpdateResume }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100"><h2 className="text-base font-bold text-slate-900">Resume Reviews</h2></div>
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">File</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {resumes.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 font-semibold">{r.student}</td>
              <td className="px-4 py-3 text-xs text-slate-500">{r.fileName}</td>
              <td className="px-4 py-3 font-bold text-emerald-600">{r.score}%</td>
              <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-slate-100">{r.status}</span></td>
              <td className="px-4 py-3 flex gap-1">
                <button onClick={() => onUpdateResume(r.id, 'Approved')} className="p-1.5 rounded bg-emerald-50 text-emerald-700" title="Approve"><Check className="w-3.5 h-3.5" /></button>
                <button onClick={() => onUpdateResume(r.id, 'Revision Requested')} className="p-1.5 rounded bg-rose-50 text-rose-700" title="Request Revision"><X className="w-3.5 h-3.5" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PerformanceReportsPage() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Performance Reports</h2>
        <p className="text-xs text-slate-500">Export student-wise, batch-wise, and assessment-wise analytics.</p>
      </div>
      <div className="flex gap-2">
        <button onClick={() => alert('Exported PDF Report')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><Download className="w-3.5 h-3.5" /> Export PDF</button>
        <button onClick={() => alert('Exported Excel Report')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold"><Download className="w-3.5 h-3.5" /> Export Excel</button>
      </div>
    </div>
  );
}

export function TrainerNotificationsPage({ notifications, onMarkRead }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><Bell className="w-4 h-4 text-emerald-600" /> Notifications</h2>
      {notifications.map((n) => (
        <div key={n.id} className={`p-3 rounded-lg border flex items-center justify-between text-sm ${n.unread ? 'bg-emerald-50/40 border-emerald-200' : 'border-slate-100'}`}>
          <div><div className="font-medium text-slate-900">{n.title}</div><div className="text-xs text-slate-400">{n.category} • {n.time}</div></div>
          {n.unread && <button onClick={() => onMarkRead(n.id)} className="text-xs font-semibold text-emerald-600 hover:underline">Mark read</button>}
        </div>
      ))}
    </div>
  );
}

export function TrainerSettingsPage({ trainer }) {
  const [name, setName] = useState(trainer?.name || 'Dr. Kavita Rao');
  const [phone, setPhone] = useState(trainer?.phone || '+91 98765 43210');
  const [dob, setDob] = useState(trainer?.dob || '');
  const [qualification, setQualification] = useState(trainer?.qualification || 'Ph.D. Computer Science');
  const [specialization, setSpecialization] = useState(trainer?.specialization || 'Python & DSA');
  const [experience, setExperience] = useState(trainer?.experience ?? 5);
  const [skills, setSkills] = useState(trainer?.skills || 'Python, DSA, System Design');
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/trainer/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: trainer?.email || 'trainer@careerprep.edu',
        name,
        phone,
        dob,
        qualification,
        specialization,
        experience: Number(experience),
        skills,
      }),
    });
    const data = await res.json();
    setProfileMsg(data.message || 'Profile updated successfully');
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMsg('New passwords do not match');
      return;
    }
    const res = await fetch('/api/trainer/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: trainer?.email || 'trainer@careerprep.edu',
        currentPassword,
        newPassword,
      }),
    });
    const data = await res.json();
    setMsg(data.message || (res.ok ? 'Password updated!' : 'Failed to update password'));
    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={handleSaveProfile} className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Personal &amp; Professional Information</h2>
          {profileMsg && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">{profileMsg}</span>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email (Login ID)</label>
            <input readOnly value={trainer?.email || 'trainer@careerprep.edu'} className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth</label>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Qualification</label>
            <input value={qualification} onChange={(e) => setQualification(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Specialization</label>
            <input value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Years of Experience</label>
            <input type="number" min="0" value={experience} onChange={(e) => setExperience(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Skills</label>
            <input value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
        </div>

        <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
          Save Profile Changes
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 h-fit">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">Change Password</h2>
        {msg && <div className="text-xs px-3 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium">{msg}</div>}
        <input required type="password" placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        <input required type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        <input required type="password" placeholder="Confirm New Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        <button type="submit" className="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
          Update Password
        </button>
      </form>
    </div>
  );
}
