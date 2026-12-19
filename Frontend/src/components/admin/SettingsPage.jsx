import { useState } from 'react';
import { Save } from 'lucide-react';

const SECTIONS = [
  { id: 'general', label: 'General & Branding' },
  { id: 'placement', label: 'Placement & Eligibility Rules' },
  { id: 'academic', label: 'Trainer & Student Config' },
  { id: 'notifications', label: 'Notifications & Integrations' },
  { id: 'security', label: 'Security & Account Policies' },
];

export default function SettingsPage() {
  const [section, setSection] = useState('general');
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({
    instituteName: 'CAREERPREP Institute',
    contactEmail: 'admin@careerprep.edu',
    timezone: 'Asia/Kolkata (IST)',
    academicYear: '2026-2027',
    minCreditScore: 70,
    minAttendance: 75,
    autoCloseJobs: true,
    requireModuleTests: true,
    attendanceLockHours: 24,
    maxResumeSizeMb: 5,
    inAppAlerts: true,
    pushAlerts: true,
    emailAlerts: true,
    sessionTimeoutMins: 60,
    maintenanceMode: false,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setToast('Portal settings saved successfully.');
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="space-y-4">
      {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">{toast}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Vertical Menu */}
        <div className="bg-white rounded-xl border border-slate-200 p-2 h-fit space-y-1 shadow-xs">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                section === s.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Right Form Panel */}
        <form onSubmit={handleSave} className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              {SECTIONS.find((s) => s.id === section)?.label}
            </h3>

            {section === 'general' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Institute Name</label><input value={form.instituteName} onChange={(e) => setForm({ ...form, instituteName: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label><input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Timezone</label><input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label><input value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
              </div>
            )}

            {section === 'placement' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Min Credit Score (%)</label><input type="number" value={form.minCreditScore} onChange={(e) => setForm({ ...form, minCreditScore: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Min Attendance (%)</label><input type="number" value={form.minAttendance} onChange={(e) => setForm({ ...form, minAttendance: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700"><input type="checkbox" checked={form.autoCloseJobs} onChange={(e) => setForm({ ...form, autoCloseJobs: e.target.checked })} /> Auto-close job drives after deadline</label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700"><input type="checkbox" checked={form.requireModuleTests} onChange={(e) => setForm({ ...form, requireModuleTests: e.target.checked })} /> Require module test completion for placement eligibility</label>
              </div>
            )}

            {section === 'academic' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Attendance Lock Window (Hours)</label><input type="number" value={form.attendanceLockHours} onChange={(e) => setForm({ ...form, attendanceLockHours: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Max Resume Upload Size (MB)</label><input type="number" value={form.maxResumeSizeMb} onChange={(e) => setForm({ ...form, maxResumeSizeMb: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
              </div>
            )}

            {section === 'notifications' && (
              <div className="space-y-2.5 text-sm">
                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50"><span>In-App Bell Alerts</span><input type="checkbox" checked={form.inAppAlerts} onChange={(e) => setForm({ ...form, inAppAlerts: e.target.checked })} /></label>
                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50"><span>FCM Push Notifications</span><input type="checkbox" checked={form.pushAlerts} onChange={(e) => setForm({ ...form, pushAlerts: e.target.checked })} /></label>
                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50"><span>Email Alerts</span><input type="checkbox" checked={form.emailAlerts} onChange={(e) => setForm({ ...form, emailAlerts: e.target.checked })} /></label>
              </div>
            )}

            {section === 'security' && (
              <div className="space-y-4">
                <div><label className="block text-xs font-semibold text-slate-700 mb-1">Session Timeout (Minutes)</label><input type="number" value={form.sessionTimeoutMins} onChange={(e) => setForm({ ...form, sessionTimeoutMins: Number(e.target.value) })} className="w-full max-w-xs px-3 py-2 text-sm border rounded-lg" /></div>
                <label className="flex items-center gap-2 text-xs font-semibold text-rose-700"><input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} /> Enable Maintenance Mode</label>
              </div>
            )}
          </div>

          {/* Sticky Save Footer */}
          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 rounded-b-xl flex justify-end sticky bottom-0">
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
              <Save className="w-3.5 h-3.5" /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
