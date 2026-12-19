import { X, Mail, Phone, GraduationCap, FileText, Star, MessageSquare, CheckCircle2 } from 'lucide-react';

export default function StudentProfileModal({ student, onClose }) {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{student.name}</h2>
            <p className="text-xs text-slate-500">
              {student.course} • Assigned Trainer: {student.trainer}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Personal & Educational Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{student.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{student.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{student.college}</span>
            </div>
          </div>

          {/* Scores: Aptitude, Technical, HR */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-indigo-700">{student.scores.aptitude}%</div>
              <div className="text-xs font-medium text-indigo-600 mt-0.5">Aptitude Score</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-emerald-700">{student.scores.technical}%</div>
              <div className="text-xs font-medium text-emerald-600 mt-0.5">Technical Score</div>
            </div>
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-amber-700">{student.scores.hr}%</div>
              <div className="text-xs font-medium text-amber-600 mt-0.5">HR Preparation Score</div>
            </div>
          </div>

          {/* Assessment History */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Assessment History</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Assessment</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Score</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {student.assessmentHistory.map((a, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{a.title}</td>
                      <td className="px-4 py-2.5 text-slate-600">{a.date}</td>
                      <td className="px-4 py-2.5 font-semibold">{a.score}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            a.status === 'Passed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Weak Topics & Resume Review */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Weak Topics</h3>
              <div className="flex flex-wrap gap-2">
                {student.weakTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-slate-500" />
                  Resume Review
                </h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {student.resumeReview.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{student.resumeReview.notes}</p>
            </div>
          </div>

          {/* Mock Interview Ratings & Trainer Feedback */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
                <Star className="w-4 h-4 text-amber-500" />
                Mock Interview Ratings (out of 5)
              </h3>
              <div className="space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span>Technical</span>
                  <span className="font-semibold">{student.mockInterviewRatings.technical} / 5</span>
                </div>
                <div className="flex justify-between">
                  <span>Communication</span>
                  <span className="font-semibold">{student.mockInterviewRatings.communication} / 5</span>
                </div>
                <div className="flex justify-between">
                  <span>Problem Solving</span>
                  <span className="font-semibold">{student.mockInterviewRatings.problemSolving} / 5</span>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
                <MessageSquare className="w-4 h-4 text-indigo-500" />
                Trainer Feedback
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{student.trainerFeedback}</p>
            </div>
          </div>

          {/* Recommended Activities */}
          <div className="border border-slate-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Recommended Activities</h3>
            <ul className="space-y-1.5">
              {student.recommendedActivities.map((act, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
