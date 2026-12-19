import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 shadow-xs ${className}`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="h-64 w-full">{children}</div>
    </div>
  );
}

export default function DashboardCharts({ data, regFilter, onRegFilterChange }) {
  const regSeries = data?.registrationSeries || [];
  const prepPerf = data?.preparationPerformance || [];
  const prepDist = data?.preparationDistribution || [];
  const assessPerf = data?.assessmentPerformance || [];
  const placementProg = data?.placementProgress || [];
  const coursePerf = data?.coursePerformance || [];
  const resumeInterview = data?.resumeAndInterview || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Student registration overview */}
      <ChartCard
        title="1. Student registration overview"
        subtitle="Student registrations over time"
        action={
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
            {['monthly', 'quarterly', 'yearly'].map((f) => (
              <button
                key={f}
                onClick={() => onRegFilterChange(f)}
                className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                  regFilter === f
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={regSeries}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="registrations"
              name="Registrations"
              stroke="#4f46e5"
              strokeWidth={2.5}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 2. Student preparation performance */}
      <ChartCard
        title="2. Student preparation performance"
        subtitle="Average scores across preparation categories"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={prepPerf}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Bar dataKey="score" name="Average Score" fill="#3b82f6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 3. Student preparation distribution */}
      <ChartCard
        title="3. Student preparation distribution"
        subtitle="Percentage of students by preparation level"
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={prepDist}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
              label={({ name, value }) => `${name} (${value}%)`}
            >
              {prepDist.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => `${v}%`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 4. Assessment performance */}
      <ChartCard
        title="4. Assessment performance"
        subtitle="Passed, Failed, and Not attempted breakdown"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={assessPerf}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip />
            <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]}>
              {assessPerf.map((entry) => (
                <Cell key={entry.status} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 5. Placement progress */}
      <ChartCard
        title="5. Placement progress"
        subtitle="Monthly applications, interview progress, and confirmed placements"
        className="lg:col-span-2"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={placementProg}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="applications" name="Applications" stroke="#3b82f6" strokeWidth={2.5} />
            <Line type="monotone" dataKey="interviews" name="Interview Progress" stroke="#f59e0b" strokeWidth={2.5} />
            <Line type="monotone" dataKey="placements" name="Confirmed Placements" stroke="#10b981" strokeWidth={2.5} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 6. Course-wise student performance */}
      <ChartCard
        title="6. Course-wise student performance"
        subtitle="Average scores across courses"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={coursePerf} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis type="category" dataKey="course" width={100} tick={{ fontSize: 12, fill: '#334155' }} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Bar dataKey="avgScore" name="Avg Score" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 7. Resume and interview overview */}
      <ChartCard
        title="7. Resume and interview overview"
        subtitle="Resume reviews and interview pipeline"
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={resumeInterview}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={86}
              paddingAngle={3}
            >
              {resumeInterview.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
