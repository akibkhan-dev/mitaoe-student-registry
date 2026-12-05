import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { studentApi } from '../services/api';
import {
  ACADEMIC_YEARS,
  COMMON_DEPARTMENTS,
  type PaginationMeta,
  type Student,
} from '../types/student';

interface StudentListViewProps {
  refreshToken: number;
  knownDepartments: string[];
  onAddStudent: () => void;
  onViewStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onRequestDelete: (student: Student) => void;
}

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Added' },
  { value: 'rollNumber', label: 'Roll Number' },
  { value: 'name', label: 'Student Name' },
  { value: 'department', label: 'Department' },
  { value: 'year', label: 'Academic Year' },
];

export function StudentListView({
  refreshToken,
  knownDepartments,
  onAddStudent,
  onViewStudent,
  onEditStudent,
  onRequestDelete,
}: StudentListViewProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    totalRecords: 0,
    currentPage: 1,
    totalPages: 0,
    limit: 10,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search input to avoid excessive network queries while typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      setLoading(true);
      setError(null);

      try {
        const res = await studentApi.getStudents({
          page,
          limit,
          search: debouncedSearch,
          department,
          year,
          sortBy,
          order,
        });

        if (!cancelled) {
          setStudents(res.data);
          setPagination(res.pagination);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load students');
          setStudents([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadStudents();
    return () => {
      cancelled = true;
    };
  }, [page, limit, debouncedSearch, department, year, sortBy, order, refreshToken]);

  const departmentChoices = Array.from(
    new Set([...COMMON_DEPARTMENTS, ...knownDepartments])
  ).sort();

  const hasActiveFilters = Boolean(
    searchInput.trim() || department || year || sortBy !== 'createdAt' || order !== 'desc'
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartment('');
    setYear('');
    setSortBy('createdAt');
    setOrder('desc');
    setPage(1);
  };

  const handleColumnSort = (field: string) => {
    if (sortBy === field) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setOrder('asc');
    }
    setPage(1);
  };

  const renderSortIcon = (field: string) => {
    if (sortBy !== field) return null;
    return order === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Student Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, sort, and manage student records persisted in MongoDB.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-500 tabular-nums">
          {pagination.totalRecords}{' '}
          {pagination.totalRecords === 1 ? 'student record' : 'student records'}
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, or roll number..."
              aria-label="Search students"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            >
              <option value="">All Departments</option>
              {departmentChoices.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by academic year"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            >
              <option value="">All Years</option>
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort field"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
                setPage(1);
              }}
              title={`Sort order: ${order === 'asc' ? 'Ascending' : 'Descending'}`}
              aria-label={`Toggle sort order, currently ${order === 'asc' ? 'ascending' : 'descending'}`}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {order === 'asc' ? (
                <ArrowUp className="h-4 w-4" />
              ) : (
                <ArrowDown className="h-4 w-4" />
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters"
                aria-label="Reset all filters"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Table Surface */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {error ? (
          <div className="p-10 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
              Could not load students
            </h2>
            <p className="mt-1 max-w-md mx-auto text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={() => setPage((p) => p)}
              className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 pl-5 pr-3">
                    <button
                      type="button"
                      onClick={() => handleColumnSort('rollNumber')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Roll No.</span>
                      {renderSortIcon('rollNumber')}
                    </button>
                  </th>
                  <th className="py-3.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleColumnSort('name')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Student</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-3.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleColumnSort('department')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Department</span>
                      {renderSortIcon('department')}
                    </button>
                  </th>
                  <th className="py-3.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleColumnSort('year')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Year &amp; Div</span>
                      {renderSortIcon('year')}
                    </button>
                  </th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Phone</th>
                  <th className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  [1, 2, 3, 4, 5].map((skeleton) => (
                    <tr key={skeleton}>
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="h-4 w-12 rounded bg-slate-100" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-4 w-36 rounded bg-slate-100" />
                        <div className="mt-1.5 h-3 w-44 rounded bg-slate-100" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-4 w-40 rounded bg-slate-100" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-4 w-24 rounded bg-slate-100" />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="h-4 w-24 rounded bg-slate-100" />
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="ml-auto h-4 w-20 rounded bg-slate-100" />
                      </td>
                    </tr>
                  ))
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-6 text-center">
                      <p className="font-display text-base font-medium text-slate-900">
                        {hasActiveFilters
                          ? 'No matching student records'
                          : 'No students in the database yet'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {hasActiveFilters
                          ? 'Try adjusting your search query or clearing active department/year filters.'
                          : 'Add your first student record to start managing enrollment data.'}
                      </p>
                      <div className="mt-4 flex items-center justify-center gap-3">
                        {hasActiveFilters ? (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Reset Filters
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onAddStudent}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                          >
                            <UserPlus className="h-4 w-4" />
                            <span>Add First Student</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr
                      key={student._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-xs font-medium text-slate-700 tabular-nums whitespace-nowrap">
                        {student.rollNumber}
                      </td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => onViewStudent(student)}
                          className="text-left group focus-visible:outline-none focus-visible:underline"
                        >
                          <p className="font-medium text-slate-900 group-hover:text-blue-700 transition-colors">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500">{student.email}</p>
                        </button>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">{student.department}</td>
                      <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                        <span>{student.year}</span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-500">Div {student.division}</span>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {student.phone}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onViewStudent(student)}
                            title="View student details"
                            aria-label={`View ${student.name}`}
                            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditStudent(student)}
                            title="Edit student"
                            aria-label={`Edit ${student.name}`}
                            className="rounded-md p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(student)}
                            title="Delete student"
                            aria-label={`Delete ${student.name}`}
                            className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!error && pagination.totalRecords > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="tabular-nums">
                Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)} ·{' '}
                {pagination.totalRecords} total
              </span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
