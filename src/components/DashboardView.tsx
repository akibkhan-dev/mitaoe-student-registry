import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import type {
  ActivityItem,
  HealthResponse,
  Student,
  StudentStatsData,
  ViewSection,
} from '../types/student';

interface DashboardViewProps {
  health: HealthResponse | null;
  stats: StudentStatsData | null;
  sessionActivity: ActivityItem[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onNavigate: (view: ViewSection) => void;
  onViewStudent: (student: Student) => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function DashboardView({
  health,
  stats,
  sessionActivity,
  loading,
  error,
  onRefresh,
  onNavigate,
  onViewStudent,
}: DashboardViewProps) {
  const isDbConnected = health?.database === 'connected';
  const totalStudents = stats?.totalStudents ?? 0;
  const departmentStats = stats?.departmentStats ?? [];
  const yearStats = stats?.yearStats ?? [];
  const recentStudents = stats?.recentStudents ?? [];

  // Combine session events (including deletes) with persisted DB activity
  const combinedActivity: ActivityItem[] = [
    ...sessionActivity,
    ...(stats?.recentActivity ?? []).filter(
      (dbItem) =>
        !sessionActivity.some(
          (s) => s.studentId === dbItem.studentId && s.action === dbItem.action
        )
    ),
  ].slice(0, 6);

  const maxDeptCount = departmentStats.reduce((max, item) => Math.max(max, item.count), 1);
  const maxYearCount = yearStats.reduce((max, item) => Math.max(max, item.count), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Academic Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live student enrollment records and REST API status from MongoDB Atlas.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Database Connection Notice when MongoDB URI is not yet configured */}
      {health && !isDbConnected && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-amber-950">
                MongoDB Atlas Connection Required
              </h2>
              <p className="mt-1 text-sm text-amber-900 leading-relaxed">
                The Express REST API server is running, but MongoDB is currently{' '}
                <span className="font-medium">{health.database}</span>. Add your{' '}
                <code className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">
                  MONGODB_URI
                </code>{' '}
                connection string to the backend environment variables and restart the server to
                store and query live student records.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="font-medium text-amber-950 underline underline-offset-4 hover:text-amber-800"
                >
                  Open Connection Settings
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('api-docs')}
                  className="font-medium text-amber-950 underline underline-offset-4 hover:text-amber-800"
                >
                  View API Endpoints
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && isDbConnected && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="text-sm font-medium text-red-800 underline underline-offset-4 hover:text-red-950 whitespace-nowrap"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4-Column Metric Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Total Students</p>
          {loading && !stats ? (
            <div className="mt-3 h-8 w-20 rounded bg-slate-100" />
          ) : (
            <p className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
              {totalStudents}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">Stored in MongoDB collection</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Departments</p>
          {loading && !stats ? (
            <div className="mt-3 h-8 w-16 rounded bg-slate-100" />
          ) : (
            <p className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
              {stats?.departmentCount ?? 0}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">Active engineering branches</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Academic Years</p>
          {loading && !stats ? (
            <div className="mt-3 h-8 w-16 rounded bg-slate-100" />
          ) : (
            <p className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
              {stats?.yearCount ?? 0}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">Represented cohorts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">API &amp; Database</p>
          <div className="mt-2.5 flex items-center gap-2">
            {isDbConnected ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="font-display text-xl font-semibold text-emerald-700">
                  Connected
                </span>
              </>
            ) : (
              <>
                <Database className="h-5 w-5 text-amber-600 shrink-0" aria-hidden="true" />
                <span className="font-display text-xl font-semibold text-amber-700">
                  {health ? 'Disconnected' : 'Checking'}
                </span>
              </>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            {health ? `API v${health.version} · ${health.status.toUpperCase()}` : 'Querying /api/health'}
          </p>
        </div>
      </div>

      {/* Department & Year-wise Statistics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Department Distribution
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Student count grouped by academic department
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {departmentStats.length} groups
            </span>
          </div>

          {loading && !stats ? (
            <div className="mt-5 space-y-4">
              {[1, 2, 3].map((row) => (
                <div key={row} className="space-y-2">
                  <div className="h-4 w-48 rounded bg-slate-100" />
                  <div className="h-2 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : departmentStats.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600">No department statistics yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Department totals appear automatically once students are added to MongoDB.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {departmentStats.map((item) => {
                const widthPercent = Math.max(8, Math.round((item.count / maxDeptCount) * 100));
                const share =
                  totalStudents > 0 ? Math.round((item.count / totalStudents) * 100) : 0;

                return (
                  <div key={item.department}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800 truncate pr-4">
                        {item.department}
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {item.count} ({share}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-700"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Year-wise Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Enrollment distribution across academic years
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {yearStats.length} cohorts
            </span>
          </div>

          {loading && !stats ? (
            <div className="mt-5 space-y-4">
              {[1, 2, 3].map((row) => (
                <div key={row} className="space-y-2">
                  <div className="h-4 w-36 rounded bg-slate-100" />
                  <div className="h-2 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : yearStats.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600">No year-wise statistics yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Add student records to view year-wise counts across FE, SE, TE, and BE cohorts.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {yearStats.map((item) => {
                const widthPercent = Math.max(8, Math.round((item.count / maxYearCount) * 100));
                const share =
                  totalStudents > 0 ? Math.round((item.count / totalStudents) * 100) : 0;

                return (
                  <div key={item.year}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">{item.year}</span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {item.count} ({share}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-700"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recently Added Students & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recently Added Students
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentStudents.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600">No students recorded yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Create your first student record via the dashboard or Postman collection.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('add-student')}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                <span>Add First Student</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentStudents.map((student) => (
                <li key={student._id}>
                  <button
                    type="button"
                    onClick={() => onViewStudent(student)}
                    className="w-full py-3.5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{student.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500 truncate">
                        {student.department} · {student.year} · Div {student.division}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs font-medium text-slate-700 tabular-nums">
                        Roll #{student.rollNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                        {formatDateTime(student.createdAt)}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recent Activity
            </h2>
            <span className="text-xs text-slate-500">Latest record mutations</span>
          </div>

          {combinedActivity.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600">No recent activity logged.</p>
              <p className="mt-1 text-xs text-slate-500">
                Create, update, or delete student records to see live activity updates here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {combinedActivity.map((item, idx) => {
                const actionLabel =
                  item.action === 'created'
                    ? 'Created'
                    : item.action === 'updated'
                      ? 'Updated'
                      : 'Deleted';
                const actionColor =
                  item.action === 'created'
                    ? 'text-emerald-700'
                    : item.action === 'updated'
                      ? 'text-blue-700'
                      : 'text-red-700';

                return (
                  <li
                    key={`${item.studentId}-${item.action}-${idx}`}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-slate-800 truncate">
                        <span className={`font-semibold ${actionColor}`}>{actionLabel}</span>{' '}
                        <span className="font-medium text-slate-900">{item.name}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 truncate">
                        Roll #{item.rollNumber} · {item.department}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
