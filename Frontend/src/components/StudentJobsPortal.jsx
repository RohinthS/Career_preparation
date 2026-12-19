import { useEffect, useState } from 'react';
import {
  Search,
  Bookmark,
  MapPin,
  Briefcase,
  Clock,
  CheckCircle2,
  Lock,
  ExternalLink,
  X,
  Upload,
  Globe,
} from 'lucide-react';

export default function StudentJobsPortal({ student, initialTab = 'all' }) {
  const [jobs, setJobs] = useState([]);
  const [liveApps, setLiveApps] = useState([]);
  const [tab, setTab] = useState(initialTab); // 'all' | 'eligible' | 'applied' | 'saved'

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [search, setSearch] = useState('');
  const [empType, setEmpType] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [savedIds, setSavedIds] = useState([]);
  const [appliedMap, setAppliedMap] = useState({});
  const [drawerJob, setDrawerJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [resumeName, setResumeName] = useState(`${(student?.name || 'Aarav_Sharma').replace(/\s+/g, '_')}_Resume.pdf`);
  const [confirmed, setConfirmed] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetch('/api/admin/jobs')
      .then((r) => r.json())
      .then((list) => setJobs(list.filter((j) => j.status !== 'Draft' && j.status !== 'Archived')));
    fetch('/api/admin/applications')
      .then((r) => r.json())
      .then((list) => setLiveApps(list))
      .catch(() => {});
  }, []);

  const studentProfile = {
    name: student?.name || 'Aarav Sharma',
    email: student?.email || 'student@careerprep.edu',
    phone: '+91 98765 43210',
    batch: student?.course || 'Full Stack (FS-2026-A)',
    creditScore: 82,
    attendance: 92,
  };

  const checkEligibility = (job) => {
    const minScore = Number(job.minCreditScore || 0);
    const minAtt = Number(job.minAttendance || 0);
    const metScore = studentProfile.creditScore >= minScore;
    const metAtt = studentProfile.attendance >= minAtt;
    return {
      eligible: metScore && metAtt,
      reasons: [
        { label: `Readiness Score >= ${minScore}% (Yours: ${studentProfile.creditScore}%)`, met: metScore },
        { label: `Attendance >= ${minAtt}% (Yours: ${studentProfile.attendance}%)`, met: metAtt },
        { label: job.eligibility || 'Academic criteria met', met: true },
      ],
    };
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!confirmed || !applyJob) return;
    await fetch('/api/admin/jobs/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: applyJob.id,
        student: studentProfile.name,
        course: studentProfile.batch,
        resumeFileName: resumeName,
      }),
    });
    setAppliedMap((prev) => ({
      ...prev,
      [applyJob.id]: { date: new Date().toISOString().slice(0, 10), stage: 'Applied' },
    }));
    setToast(`Application submitted for ${applyJob.role} at ${applyJob.company}!`);
    setTimeout(() => setToast(''), 4000);
    setApplyJob(null);
    setConfirmed(false);
  };

  const filtered = jobs
    .filter((j) => {
      const { eligible } = checkEligibility(j);
      if (tab === 'eligible' && !eligible) return false;
      if (tab === 'applied' && !appliedMap[j.id]) return false;
      if (tab === 'saved' && !savedIds.includes(j.id)) return false;
      if (empType !== 'All' && (j.employmentType || 'Full-time') !== empType) return false;
      if (workMode !== 'All' && (j.workMode || 'On-site') !== workMode) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          j.role?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.skills?.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'closing') return String(a.deadline).localeCompare(String(b.deadline));
      if (sortBy === 'salary') return parseFloat(b.salary || 0) - parseFloat(a.salary || 0);
      return 0;
    });

  const renderApplyButton = (job) => {
    const applied = appliedMap[job.id];
    const { eligible } = checkEligibility(job);
    const isClosed = job.status === 'Closed';

    if (applied) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5" /> Applied ({applied.date})
        </span>
      );
    }
    if (isClosed) {
      return (
        <button disabled className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed">
          Closed
        </button>
      );
    }
    if (!eligible) {
      return (
        <button disabled title="You do not meet the minimum readiness/attendance criteria" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-semibold cursor-not-allowed">
          <Lock className="w-3.5 h-3.5" /> Not Eligible
        </button>
      );
    }
    if (job.applyMode === 'External Link' && job.externalUrl) {
      return (
        <a href={job.externalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">
          Apply on Site <ExternalLink className="w-3.5 h-3.5" />
        </a>
      );
    }
    return (
      <button onClick={() => setApplyJob(job)} className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">
        Apply Now
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">{toast}</div>}

      {/* Top-Level Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All Jobs' },
              { id: 'eligible', label: 'Eligible for Me' },
              { id: 'applied', label: `Applied (${Object.keys(appliedMap).length})` },
              { id: 'saved', label: `Saved (${savedIds.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tab === t.id ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, company, skill..." className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <select value={empType} onChange={(e) => setEmpType(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Employment Types</option><option>Full-time</option><option>Internship</option><option>Part-time</option>
          </select>
          <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="All">All Work Modes</option><option>On-site</option><option>Remote</option><option>Hybrid</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white">
            <option value="newest">Sort: Newest</option>
            <option value="closing">Sort: Closing Soon</option>
            <option value="salary">Sort: Highest Package</option>
          </select>
        </div>
      </div>

      {/* Job Cards or My Applications Progress Tracker */}
      {tab === 'applied' ? (
        <div className="space-y-4">
          {liveApps.filter((a) => a.student?.toLowerCase() === studentProfile.name.toLowerCase()).length === 0 &&
          Object.keys(appliedMap).length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              You haven&apos;t applied to any jobs yet.
            </div>
          ) : (
            liveApps
              .filter((a) => a.student?.toLowerCase() === studentProfile.name.toLowerCase())
              .map((app) => {
                const stages = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected'];
                const currentIdx = Math.max(0, stages.indexOf(app.status));
                return (
                  <div key={app.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{app.role} — {app.company}</h3>
                        <p className="text-xs text-slate-500">{app.recruiterFeedback || 'Application submitted'}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${app.status === 'Rejected' ? 'bg-rose-50 text-rose-700' : 'bg-sky-50 text-sky-700'}`}>
                        {app.status}
                      </span>
                    </div>
                    {app.status !== 'Rejected' && (
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        {stages.map((st, idx) => (
                          <div key={st} className="space-y-1">
                            <div className={`h-1.5 rounded-full ${idx <= currentIdx ? 'bg-sky-600' : 'bg-slate-200'}`} />
                            <div className={`text-[11px] font-semibold ${idx <= currentIdx ? 'text-sky-700' : 'text-slate-400'}`}>{st}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((job) => {
          const { eligible } = checkEligibility(job);
          const skills = (job.skills || '').split(',').map((s) => s.trim()).filter(Boolean);
          const isSaved = savedIds.includes(job.id);
          return (
            <div key={job.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shrink-0">
                    {job.company?.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{job.role}</h3>
                    <p className="text-xs text-slate-500">{job.company}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {job.featured && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700">Featured</span>}
                  <button onClick={() => toggleSave(job.id)} className={`p-1.5 rounded-lg ${isSaved ? 'text-sky-600 bg-sky-50' : 'text-slate-400 hover:bg-slate-100'}`}>
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium inline-flex items-center gap-1"><Briefcase className="w-3 h-3" /> {job.employmentType || 'Full-time'}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">{job.workMode || 'On-site'}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                <span className={`px-2 py-0.5 rounded-full font-semibold ${eligible ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {eligible ? 'Eligible' : 'Not Eligible'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {skills.slice(0, 3).map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-[11px] font-medium">{s}</span>
                ))}
                {skills.length > 3 && <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">+{skills.length - 3} more</span>}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <div className="text-sm font-bold text-slate-900">{job.salary}</div>
                  <div className="text-[11px] text-slate-400 inline-flex items-center gap-1"><Clock className="w-3 h-3" /> Deadline: {String(job.deadline).replace('T', ' ')}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setDrawerJob(job)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    View Details
                  </button>
                  {renderApplyButton(job)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Slide-Over Detail Drawer */}
      {drawerJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between z-10">
              <div>
                <h3 className="text-base font-bold text-slate-900">{drawerJob.role}</h3>
                <p className="text-xs text-slate-500">{drawerJob.company} • {drawerJob.location} • {drawerJob.salary}</p>
              </div>
              <div className="flex items-center gap-2">
                {renderApplyButton(drawerJob)}
                <button onClick={() => setDrawerJob(null)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                <div><div className="text-slate-400">Experience</div><div className="font-semibold">{drawerJob.experienceLevel || 'Fresher'}</div></div>
                <div><div className="text-slate-400">Work Mode</div><div className="font-semibold">{drawerJob.workMode || 'On-site'}</div></div>
                <div><div className="text-slate-400">Openings</div><div className="font-semibold">{drawerJob.vacancies || 10}</div></div>
                <div><div className="text-slate-400">Joining</div><div className="font-semibold">{drawerJob.joiningDate || 'Immediate'}</div></div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Role Responsibilities</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{drawerJob.responsibilities || drawerJob.overview || 'Build, test, and deploy scalable software solutions.'}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2">Personalized Eligibility Checklist</h4>
                <div className="space-y-1.5">
                  {checkEligibility(drawerJob).reasons.map((r, i) => (
                    <div key={i} className={`flex items-center gap-2 text-xs p-2 rounded-lg ${r.met ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{r.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Selection Process</h4>
                <div className="text-xs text-indigo-700 bg-indigo-50 p-3 rounded-lg font-medium">{drawerJob.selectionRounds || 'Aptitude → Coding → Technical → HR'}</div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Company Summary</h4>
                <p className="text-xs text-slate-600">{drawerJob.overview || `${drawerJob.company} is hiring for ${drawerJob.role}.`}</p>
                {drawerJob.website && (
                  <a href={drawerJob.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-sky-600 font-semibold mt-1 hover:underline">
                    <Globe className="w-3.5 h-3.5" /> Visit Website
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Frictionless Apply Modal */}
      {applyJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitApplication} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900">Apply for {applyJob.role}</h3>
                <p className="text-xs text-slate-500">{applyJob.company}</p>
              </div>
              <button type="button" onClick={() => setApplyJob(null)}><X className="w-4 h-4" /></button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-800">{studentProfile.name} • {studentProfile.batch}</div>
              <div className="text-slate-500">{studentProfile.email} • {studentProfile.phone} • Readiness: {studentProfile.creditScore}%</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Attached Resume</label>
              <div className="flex items-center justify-between px-3 py-2 border border-slate-200 rounded-lg text-xs">
                <span className="font-medium text-slate-800">{resumeName}</span>
                <label className="inline-flex items-center gap-1 text-sky-600 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Change PDF
                  <input type="file" accept=".pdf" onChange={(e) => e.target.files?.[0] && setResumeName(e.target.files[0].name)} className="hidden" />
                </label>
              </div>
            </div>

            <input placeholder="Portfolio / GitHub URL (Optional)" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            <textarea rows={2} placeholder="Job-specific note (Optional)" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} required />
              I confirm my profile and resume details are accurate.
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setApplyJob(null)} className="px-4 py-2 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-5 py-2 text-xs bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold">Submit Application</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
