import { useEffect, useState } from 'react';
import {
  Plus,
  Eye,
  Edit2,
  MoreVertical,
  Pin,
  Search,
  X,
  Briefcase,
  Users,
  Copy,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from './AdminTableShell';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState('All');
  const [search, setSearch] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('All');
  const [empTypeFilter, setEmpTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [applicantDrawerJob, setApplicantDrawerJob] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const defaultForm = {
    role: '',
    company: '',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    skills: 'React, Node.js, SQL',
    vacancies: 10,
    salary: '6.5 - 8.5 LPA',
    cgpaCutoff: '7.0',
    minCreditScore: 70,
    deadline: '2026-12-21T18:00',
    status: 'Open',
    featured: false,
  };

  const [form, setForm] = useState(defaultForm);

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/admin/jobs').then((r) => r.json()),
      fetch('/api/admin/applications').then((r) => r.json()),
    ])
      .then(([jList, aList]) => {
        setJobs(jList);
        setApplications(aList);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const getApplicantCounts = (job) => {
    const matched = applications.filter(
      (a) => a.company?.toLowerCase() === job.company?.toLowerCase()
    );
    const shortlisted = matched.filter((a) =>
      ['Shortlisted', 'Selected'].includes(a.status)
    ).length;
    return { applied: matched.length, shortlisted, list: matched };
  };

  const getDeadlineUrgency = (deadlineStr) => {
    if (!deadlineStr) return { text: '—', urgent: false, past: false };
    const diffDays = Math.ceil((new Date(deadlineStr) - new Date()) / (1000 * 60 * 60 * 24));
    return {
      text: String(deadlineStr).replace('T', ' '),
      urgent: diffDays >= 0 && diffDays <= 5,
      past: diffDays < 0,
    };
  };

  const handleStatusChange = async (jobId, nextStatus) => {
    await fetch(`/api/admin/jobs/${jobId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    notify(`Status updated to ${nextStatus}`);
    load();
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      eligibility: `CGPA >= ${form.cgpaCutoff}`,
    };
    if (editingId) {
      await fetch(`/api/admin/jobs/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      notify(`Updated ${form.role} at ${form.company}`);
    } else {
      await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      notify(`Published ${form.role} at ${form.company}`);
    }
    setModalOpen(false);
    setEditingId(null);
    setForm(defaultForm);
    load();
  };

  const filtered = [...jobs]
    .filter((j) => {
      if (statusTab !== 'All' && j.status !== statusTab) return false;
      if (workModeFilter !== 'All' && (j.workMode || 'On-site') !== workModeFilter) return false;
      if (empTypeFilter !== 'All' && (j.employmentType || 'Full-time') !== empTypeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          j.role?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.skills?.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      const pinDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
      if (sortBy === 'closing') return String(a.deadline).localeCompare(String(b.deadline));
      if (sortBy === 'applicants') return getApplicantCounts(b).applied - getApplicantCounts(a).applied;
      return 0;
    });

  return (
    <div className="space-y-5">
      {toast && (
        <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
          {toast}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-2xl font-bold text-slate-900">{jobs.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Drives</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-2xl font-bold text-emerald-600">{jobs.filter((j) => j.status === 'Open').length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Open Drives</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-2xl font-bold text-indigo-600">{applications.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Applied</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-2xl font-bold text-slate-900">{jobs.reduce((a, b) => a + Number(b.vacancies || 0), 0)}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Vacancies</div>
        </div>
      </div>

      {/* Quick Status Tabs + Post Job Opportunity Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Open', 'Interviewing', 'Draft', 'Closed'].map((t) => (
            <button
              key={t}
              onClick={() => setStatusTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusTab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(defaultForm);
            setStep(1);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Post Job Opportunity
        </button>
      </div>

      {/* Unified Search & Filter Bar + Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, location, skill..."
              className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={workModeFilter} onChange={(e) => setWorkModeFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Work Modes</option><option>On-site</option><option>Remote</option><option>Hybrid</option>
            </select>
            <select value={empTypeFilter} onChange={(e) => setEmpTypeFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="All">All Employment Types</option><option>Full-time</option><option>Internship</option><option>Part-time</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
              <option value="newest">Sort: Newest</option>
              <option value="closing">Sort: Closing Soon</option>
              <option value="applicants">Sort: Most Applicants</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading job opportunities...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No job opportunities match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Company &amp; Role</th>
                  <th className="px-4 py-3">Compensation</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Openings</th>
                  <th className="px-4 py-3">Applicants</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((job) => {
                  const counts = getApplicantCounts(job);
                  const dl = getDeadlineUrgency(job.deadline);
                  return (
                    <tr
                      key={job.id}
                      className={`hover:bg-slate-50/70 ${job.featured ? 'border-l-4 border-l-indigo-500 bg-indigo-50/10' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {job.company?.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              {job.featured && <Pin className="w-3 h-3 text-indigo-600" />}
                              {job.role}
                            </div>
                            <div className="text-xs text-slate-400">{job.company} • {job.workMode || 'On-site'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{job.salary}</td>
                      <td className="px-4 py-3 text-slate-600">{job.location}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${dl.past ? 'text-rose-600' : dl.urgent ? 'text-amber-600 font-semibold' : 'text-slate-600'}`}>
                          {dl.text}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{job.vacancies}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setApplicantDrawerJob(job)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-xs font-semibold text-slate-700 hover:text-indigo-700"
                        >
                          <Users className="w-3.5 h-3.5" />
                          {counts.applied} applied • {counts.shortlisted} shortlisted
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={job.status}
                          onChange={(e) => handleStatusChange(job.id, e.target.value)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border-0 cursor-pointer ${
                            job.status === 'Open'
                              ? 'bg-emerald-50 text-emerald-700'
                              : job.status === 'Interviewing'
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <option>Open</option>
                          <option>Interviewing</option>
                          <option>Draft</option>
                          <option>Paused</option>
                          <option>Closed</option>
                          <option>Archived</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 relative">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setApplicantDrawerJob(job)} title="View Applicants" className="p-1.5 rounded hover:bg-slate-100 text-slate-600">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(job.id);
                              setForm({ ...defaultForm, ...job });
                              setStep(1);
                              setModalOpen(true);
                            }}
                            title="Edit"
                            className="p-1.5 rounded hover:bg-slate-100 text-indigo-600"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setOpenMenuId(openMenuId === job.id ? null : job.id)}
                            title="More actions"
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {openMenuId === job.id && (
                          <div className="absolute right-4 top-10 z-20 w-44 bg-white rounded-xl shadow-lg border border-slate-200 py-1 text-xs">
                            <button
                              onClick={async () => {
                                await fetch(`/api/admin/jobs/${job.id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ featured: !job.featured }),
                                });
                                setOpenMenuId(null);
                                load();
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
                            >
                              <Pin className="w-3.5 h-3.5 text-indigo-600" /> {job.featured ? 'Unpin Drive' : 'Pin Drive'}
                            </button>
                            <button
                              onClick={async () => {
                                await fetch('/api/admin/jobs', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ ...job, id: undefined, role: `${job.role} (Copy)`, status: 'Draft' }),
                                });
                                setOpenMenuId(null);
                                load();
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
                            >
                              <Copy className="w-3.5 h-3.5" /> Duplicate
                            </button>
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                notify(`Previewing "${job.role}" as Student`);
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
                            >
                              <Eye className="w-3.5 h-3.5 text-sky-600" /> Preview as Student
                            </button>
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmDelete(job);
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Applicant Pipeline Slide-Over Drawer */}
      {applicantDrawerJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900">{applicantDrawerJob.role} — Applicants</h3>
                <p className="text-xs text-slate-500">{applicantDrawerJob.company}</p>
              </div>
              <button onClick={() => setApplicantDrawerJob(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2.5">
              {getApplicantCounts(applicantDrawerJob).list.length === 0 ? (
                <div className="text-sm text-slate-500 py-8 text-center">No applicants yet for this drive.</div>
              ) : (
                getApplicantCounts(applicantDrawerJob).list.map((app) => (
                  <div key={app.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold text-slate-900">{app.student}</div>
                      <div className="text-xs text-slate-500">{app.recruiterFeedback}</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">{app.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Guided 4-Step Post/Edit Job Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto">
            <div className="bg-slate-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-base font-bold">{editingId ? 'Edit Job Opportunity' : 'Post Job Opportunity'}</h3>
                  <p className="text-xs text-slate-400">Step {step} of 4</p>
                </div>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-4 border-b border-slate-100 bg-slate-50 text-xs font-semibold">
              {['1. Job Basics', '2. Role & Pay', '3. Eligibility', '4. Logistics & Publish'].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(idx + 1)}
                  className={`py-3 text-center border-b-2 ${step === idx + 1 ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveJob} className="p-6 space-y-5">
              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label><input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Company Name *</label><input required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Location *</label><input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Work Mode</label><select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option>On-site</option><option>Remote</option><option>Hybrid</option></select></div>
                </div>
              )}
              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Salary / Stipend</label><input value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Openings</label><input type="number" min="1" value={form.vacancies} onChange={(e) => setForm({ ...form, vacancies: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div className="sm:col-span-2"><label className="block text-xs font-semibold text-slate-700 mb-1">Required Skills</label><input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                </div>
              )}
              {step === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">CGPA Cutoff</label><input value={form.cgpaCutoff} onChange={(e) => setForm({ ...form, cgpaCutoff: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Min Readiness Score (%)</label><input type="number" value={form.minCreditScore} onChange={(e) => setForm({ ...form, minCreditScore: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                </div>
              )}
              {step === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Deadline</label><input type="datetime-local" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                  <div><label className="block text-xs font-semibold text-slate-700 mb-1">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option>Open</option><option>Interviewing</option><option>Draft</option><option>Closed</option></select></div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Pin / Feature this drive</label>
                </div>
              )}

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <button type="button" onClick={() => (step > 1 ? setStep(step - 1) : setModalOpen(false))} className="px-4 py-2 text-xs font-semibold border rounded-lg">{step > 1 ? 'Previous' : 'Cancel'}</button>
                {step < 4 ? (
                  <button type="button" onClick={() => setStep(step + 1)} className="px-5 py-2 text-xs bg-indigo-600 text-white rounded-lg font-semibold">Next Step</button>
                ) : (
                  <button type="submit" className="px-5 py-2 text-xs bg-emerald-600 text-white rounded-lg font-semibold">{editingId ? 'Save Changes' : 'Publish Job'}</button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Job Drive"
        message={`Delete ${confirmDelete?.role} at ${confirmDelete?.company}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          await fetch(`/api/admin/jobs/${confirmDelete.id}`, { method: 'DELETE' });
          setConfirmDelete(null);
          notify('Job deleted');
          load();
        }}
      />
    </div>
  );
}
