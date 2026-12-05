import { useState } from 'react';
import { ArrowLeft, Check, Copy, Pencil, Trash2 } from 'lucide-react';
import type { Student } from '../types/student';

interface StudentDetailViewProps {
  student: Student;
  onBack: () => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

function formatFullTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function StudentDetailView({
  student,
  onBack,
  onEdit,
  onDelete,
}: StudentDetailViewProps) {
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(student._id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Directory</span>
          </button>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-900">
            {student.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Roll #{student.rollNumber} · {student.department} · {student.year}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onEdit(student)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(student)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Academic & Contact Details */}
      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        <div className="p-6">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Academic Information
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Full Name</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">{student.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Roll Number</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                {student.rollNumber}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Department</dt>
              <dd className="mt-1 text-sm text-slate-900">{student.department}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Year &amp; Division</dt>
              <dd className="mt-1 text-sm text-slate-900">
                {student.year} · Division {student.division}
              </dd>
            </div>
          </dl>
        </div>

        <div className="p-6">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Contact Details
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Email Address</dt>
              <dd className="mt-1 text-sm text-slate-900 break-all">{student.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Phone Number</dt>
              <dd className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {student.phone}
              </dd>
            </div>
          </dl>
        </div>

        <div className="p-6">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Database Record Metadata
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">MongoDB ObjectId</dt>
              <dd className="mt-1 flex items-center gap-2">
                <code className="font-mono text-xs text-slate-800 bg-slate-100 px-2.5 py-1 rounded">
                  {student._id}
                </code>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Created At</dt>
              <dd className="mt-1 font-mono text-xs text-slate-700 tabular-nums">
                {formatFullTimestamp(student.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Last Updated</dt>
              <dd className="mt-1 font-mono text-xs text-slate-700 tabular-nums">
                {formatFullTimestamp(student.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
