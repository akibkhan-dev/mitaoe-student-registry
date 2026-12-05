import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Menu,
  UserPlus,
  X,
} from 'lucide-react';
import { ApiDocsView } from './components/ApiDocsView';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { StudentDetailView } from './components/StudentDetailView';
import { StudentFormView } from './components/StudentFormView';
import { StudentListView } from './components/StudentListView';
import { studentApi } from './services/api';
import type {
  ActivityItem,
  HealthResponse,
  Student,
  StudentStatsData,
  ToastNotification,
  ViewSection,
} from './types/student';

const BREADCRUMB_MAP: Record<ViewSection, string[]> = {
  dashboard: ['MITAOE Registry', 'Dashboard'],
  students: ['MITAOE Registry', 'Student Directory'],
  'add-student': ['MITAOE Registry', 'Student Directory', 'Add Student'],
  'edit-student': ['MITAOE Registry', 'Student Directory', 'Edit Student'],
  'student-details': ['MITAOE Registry', 'Student Directory', 'Student Profile'],
  'api-docs': ['MITAOE Registry', 'API Documentation'],
  settings: ['MITAOE Registry', 'Settings'],
};

export default function App() {
  const [activeView, setActiveView] = useState<ViewSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [stats, setStats] = useState<StudentStatsData | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [refreshToken, setRefreshToken] = useState(0);
  const [sessionActivity, setSessionActivity] = useState<ActivityItem[]>([]);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const notify = useCallback((type: ToastNotification['type'], message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const loadHealthAndStats = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError(null);

    try {
      const healthRes = await studentApi.getHealth();
      setHealth(healthRes);

      if (healthRes.database === 'connected') {
        const statsRes = await studentApi.getStats();
        setStats(statsRes.data);
      } else {
        setStats(null);
      }
    } catch (err) {
      setHealth(null);
      setStats(null);
      setDashboardError(
        err instanceof Error ? err.message : 'Unable to connect to the backend API.'
      );
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealthAndStats();
  }, [loadHealthAndStats, refreshToken]);

  const handleNavigate = (view: ViewSection) => {
    if (view !== 'student-details' && view !== 'edit-student') {
      setSelectedStudent(null);
    }
    setActiveView(view);
  };

  const handleViewStudent = async (student: Student) => {
    setSelectedStudent(student);
    setActiveView('student-details');

    // Refresh latest record from GET /api/students/:id
    try {
      const fresh = await studentApi.getStudentById(student._id);
      setSelectedStudent(fresh.data);
    } catch {
      // Keep already-loaded student object if refresh fails
    }
  };

  const handleEditStudent = (student: Student) => {
    setSelectedStudent(student);
    setActiveView('edit-student');
  };

  const handleFormSuccess = (savedStudent: Student, mode: 'create' | 'edit') => {
    setSelectedStudent(savedStudent);
    setSessionActivity((prev) => [
      {
        studentId: savedStudent._id,
        name: savedStudent.name,
        rollNumber: savedStudent.rollNumber,
        department: savedStudent.department,
        action: mode === 'create' ? 'created' : 'updated',
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 9),
    ]);
    setRefreshToken((n) => n + 1);
    notify(
      'success',
      mode === 'create'
        ? `${savedStudent.name} was added to MongoDB.`
        : `${savedStudent.name}'s record was updated.`
    );
    setActiveView('student-details');
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setDeleting(true);

    try {
      await studentApi.deleteStudent(studentToDelete._id);
      setSessionActivity((prev) => [
        {
          studentId: studentToDelete._id,
          name: studentToDelete.name,
          rollNumber: studentToDelete.rollNumber,
          department: studentToDelete.department,
          action: 'deleted',
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 9),
      ]);
      notify('success', `${studentToDelete.name} was deleted from the registry.`);
      setStudentToDelete(null);
      setRefreshToken((n) => n + 1);

      if (activeView === 'student-details' || activeView === 'edit-student') {
        setSelectedStudent(null);
        setActiveView('students');
      }
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Failed to delete student record.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const breadcrumbs = BREADCRUMB_MAP[activeView];
  const knownDepartments = (stats?.departmentStats ?? []).map((item) => item.department);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span key={crumb} className="flex items-center gap-2 min-w-0">
                    {index > 0 && (
                      <span className="text-slate-300" aria-hidden="true">
                        /
                      </span>
                    )}
                    <span
                      className={`truncate ${
                        isLast ? 'font-semibold text-slate-900' : 'text-slate-500 hidden sm:inline'
                      }`}
                    >
                      {crumb}
                    </span>
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView !== 'add-student' && (
              <button
                type="button"
                onClick={() => handleNavigate('add-student')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add Student</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {activeView === 'dashboard' && (
              <DashboardView
                health={health}
                stats={stats}
                sessionActivity={sessionActivity}
                loading={dashboardLoading}
                error={dashboardError}
                onRefresh={() => setRefreshToken((n) => n + 1)}
                onNavigate={handleNavigate}
                onViewStudent={handleViewStudent}
              />
            )}

            {activeView === 'students' && (
              <StudentListView
                refreshToken={refreshToken}
                knownDepartments={knownDepartments}
                onAddStudent={() => handleNavigate('add-student')}
                onViewStudent={handleViewStudent}
                onEditStudent={handleEditStudent}
                onRequestDelete={(student) => setStudentToDelete(student)}
              />
            )}

            {activeView === 'add-student' && (
              <StudentFormView
                mode="create"
                onSuccess={handleFormSuccess}
                onCancel={() => handleNavigate('students')}
              />
            )}

            {activeView === 'edit-student' && selectedStudent && (
              <StudentFormView
                mode="edit"
                initialStudent={selectedStudent}
                onSuccess={handleFormSuccess}
                onCancel={() => setActiveView('student-details')}
              />
            )}

            {activeView === 'student-details' && selectedStudent && (
              <StudentDetailView
                student={selectedStudent}
                onBack={() => handleNavigate('students')}
                onEdit={handleEditStudent}
                onDelete={(student) => setStudentToDelete(student)}
              />
            )}

            {activeView === 'api-docs' && <ApiDocsView />}

            {activeView === 'settings' && (
              <SettingsView
                health={health}
                onHealthUpdated={(nextHealth) => {
                  setHealth(nextHealth);
                  setRefreshToken((n) => n + 1);
                }}
                onNotify={notify}
              />
            )}
          </div>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(studentToDelete)}
        title="Delete Student Record"
        description={
          studentToDelete
            ? `Are you sure you want to permanently remove ${studentToDelete.name} (Roll #${studentToDelete.rollNumber}) from MongoDB? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
        >
          {toasts.map((toast) => {
            const borderClass =
              toast.type === 'success'
                ? 'border-emerald-200 bg-white text-slate-900'
                : toast.type === 'error'
                  ? 'border-red-200 bg-white text-slate-900'
                  : 'border-slate-200 bg-white text-slate-900';

            return (
              <div
                key={toast.id}
                className={`flex items-start gap-3 rounded-xl border p-4 shadow-md ${borderClass}`}
              >
                {toast.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : toast.type === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                )}
                <p className="flex-1 text-sm leading-snug">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
