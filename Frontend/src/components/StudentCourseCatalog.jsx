import { useEffect, useState } from 'react';
import { BookOpen, Clock, Search, ChevronRight, ArrowLeft, PlayCircle, CheckCircle2, FileText, ChevronLeft } from 'lucide-react';

export default function StudentCourseCatalog({ enrolledCourseName = 'Full Stack' }) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState({});

  useEffect(() => {
    fetch('/api/admin/courses')
      .then((r) => r.json())
      .then((list) => setCourses(list.filter((c) => c.status === 'Published')));
  }, []);

  const filtered = courses.filter(
    (c) =>
      (categoryFilter === 'All' || c.category === categoryFilter) &&
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  const enrolled = filtered.filter((c) =>
    c.name.toLowerCase().includes(enrolledCourseName.toLowerCase().split(' ')[0])
  );
  const available = filtered.filter((c) => !enrolled.includes(c));

  const allLessonsForCourse = (course) =>
    (course?.subjects || []).flatMap((s) =>
      (s.topics || []).flatMap((t) => (t.lessons || []).map((l) => ({ ...l, topicName: t.name, subjectName: s.name })))
    );

  // Dedicated Lesson Viewer Page
  if (selectedCourse && activeLesson) {
    const allLessons = allLessonsForCourse(selectedCourse);
    const idx = allLessons.findIndex((l) => l.id === activeLesson.id);
    const prevLesson = idx > 0 ? allLessons[idx - 1] : null;
    const nextLesson = idx < allLessons.length - 1 ? allLessons[idx + 1] : null;
    const isDone = !!completedLessons[activeLesson.id];

    return (
      <div className="space-y-5">
        <button onClick={() => setActiveLesson(null)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to {selectedCourse.name} Syllabus
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="aspect-video w-full bg-slate-900">
            <iframe
              className="w-full h-full"
              src={activeLesson.youtubeUrl || 'https://www.youtube.com/embed/O6P86uwfdR0'}
              title={activeLesson.title}
              allowFullScreen
            />
          </div>
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-sky-600">{activeLesson.subjectName} • {activeLesson.topicName}</div>
                <h2 className="text-xl font-bold text-slate-900 mt-0.5">{activeLesson.title}</h2>
              </div>
              <button
                onClick={() => setCompletedLessons((p) => ({ ...p, [activeLesson.id]: !isDone }))}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${
                  isDone ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isDone ? 'Completed' : 'Mark as Completed'}
              </button>
            </div>

            <p className="text-sm text-slate-600">{activeLesson.description}</p>

            {activeLesson.materials?.length > 0 && (
              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">Downloadable Resources</h4>
                <div className="flex flex-wrap gap-2">
                  {activeLesson.materials.map((m) => (
                    <span key={m} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
                      <FileText className="w-3.5 h-3.5 text-sky-600" /> {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-slate-100">
              <button
                disabled={!prevLesson}
                onClick={() => setActiveLesson(prevLesson)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous Lesson
              </button>
              <button
                disabled={!nextLesson}
                onClick={() => setActiveLesson(nextLesson)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold disabled:opacity-40"
              >
                Next Lesson <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dedicated Course Syllabus Page
  if (selectedCourse) {
    const allLessons = allLessonsForCourse(selectedCourse);
    const doneCount = allLessons.filter((l) => completedLessons[l.id]).length;
    const pct = allLessons.length ? Math.round((doneCount / allLessons.length) * 100) : 0;

    return (
      <div className="space-y-5">
        <button onClick={() => setSelectedCourse(null)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Courses
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">{selectedCourse.category} • {selectedCourse.difficulty || 'Intermediate'}</span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{selectedCourse.name}</h2>
              <p className="text-sm text-slate-500">{selectedCourse.description}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-sky-600">{pct}%</div>
              <div className="text-xs text-slate-500">Course Progress ({doneCount}/{allLessons.length} lessons)</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {(selectedCourse.subjects || []).map((sub) => (
            <div key={sub.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">{sub.name}</h3>
              {(sub.topics || []).map((topic) => (
                <div key={topic.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                  <div className="font-semibold text-sm text-slate-900">{topic.name}</div>
                  <div className="text-xs text-slate-500">Subtopics: {(topic.subtopics || []).join(', ')}</div>
                  <div className="space-y-1.5 pt-2">
                    {(topic.lessons || []).map((lesson) => {
                      const done = !!completedLessons[lesson.id];
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setActiveLesson({ ...lesson, topicName: topic.name, subjectName: sub.name })}
                          className="w-full flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 hover:border-sky-400 text-left text-xs"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                            <PlayCircle className="w-4 h-4 text-sky-600" />
                            {lesson.title}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full font-medium ${done ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                            {done ? 'Completed' : 'Watch Lesson'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const renderCard = (c, isEnrolled) => {
    const topicCount = (c.subjects || []).reduce((a, s) => a + (s.topics?.length || 0), 0);
    return (
      <div key={c.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col">
        <div className="h-32 bg-slate-200 relative">
          {c.image && <img src={c.image} alt={c.name} className="w-full h-full object-cover" />}
          <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${isEnrolled ? 'bg-sky-600 text-white' : 'bg-white text-slate-700'}`}>
            {isEnrolled ? 'My Course' : 'Available'}
          </span>
        </div>
        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <div className="text-[11px] font-semibold text-sky-600">{c.category} • {c.difficulty || 'Intermediate'}</div>
            <h4 className="font-bold text-slate-900 text-sm mt-0.5">{c.name}</h4>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {c.duration || '12 Weeks'}</span>
            <span>{c.subjects?.length || 0} Subjects • {topicCount} Topics</span>
          </div>
          <button
            onClick={() => setSelectedCourse(c)}
            className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
          >
            View Syllabus <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">My Courses &amp; Available Catalog</h2>
          <p className="text-xs text-slate-500">Explore published courses, watch video tutorials, and track your syllabus progress.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses..." className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg" />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
            <option value="All">All Categories</option>
            <option value="Aptitude">Aptitude</option>
            <option value="Technical">Technical</option>
            <option value="Programming">Programming</option>
            <option value="Computer Skills">Computer Skills</option>
          </select>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-sky-600" /> My Courses</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrolled.map((c) => renderCard(c, true))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3">Available Courses</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {available.map((c) => renderCard(c, false))}
        </div>
      </div>
    </div>
  );
}
