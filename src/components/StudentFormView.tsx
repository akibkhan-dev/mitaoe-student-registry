import { useState } from 'react';
import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
import { ApiError, studentApi } from '../services/api';
import {
  ACADEMIC_YEARS,
  COMMON_DEPARTMENTS,
  type Student,
  type StudentPayload,
} from '../types/student';

interface StudentFormViewProps {
  mode: 'create' | 'edit';
  initialStudent?: Student | null;
  onSuccess: (student: Student, mode: 'create' | 'edit') => void;
  onCancel: () => void;
}

interface FormState {
  name: string;
  rollNumber: string;
  email: string;
  department: string;
  year: string;
  division: string;
  phone: string;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[0-9]{10,15}$/;

export function StudentFormView({
  mode,
  initialStudent,
  onSuccess,
  onCancel,
}: StudentFormViewProps) {
  const [form, setForm] = useState<FormState>({
    name: initialStudent?.name ?? '',
    rollNumber: initialStudent ? String(initialStudent.rollNumber) : '',
    email: initialStudent?.email ?? '',
    department: initialStudent?.department ?? '',
    year: initialStudent?.year ?? 'Second Year',
    division: initialStudent?.division ?? 'A',
    phone: initialStudent?.phone ?? '',
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const validateClient = (): StudentPayload | null => {
    const errors: Partial<Record<keyof FormState, string>> = {};

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      errors.name = 'Student name is required';
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      errors.name = 'Name must be between 2 and 100 characters';
    }

    const parsedRoll = Number(form.rollNumber.trim());
    if (!form.rollNumber.trim()) {
      errors.rollNumber = 'Roll number is required';
    } else if (!Number.isInteger(parsedRoll) || parsedRoll < 1 || parsedRoll > 999999999) {
      errors.rollNumber = 'Roll number must be a positive whole integer';
    }

    const trimmedEmail = form.email.trim().toLowerCase();
    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }

    const trimmedDepartment = form.department.trim();
    if (!trimmedDepartment) {
      errors.department = 'Department is required';
    } else if (trimmedDepartment.length < 2 || trimmedDepartment.length > 100) {
      errors.department = 'Department must be between 2 and 100 characters';
    }

    if (!form.year.trim()) {
      errors.year = 'Academic year is required';
    }

    const trimmedDivision = form.division.trim().toUpperCase();
    if (!trimmedDivision) {
      errors.division = 'Division is required';
    } else if (trimmedDivision.length > 10) {
      errors.division = 'Division cannot exceed 10 characters';
    }

    const trimmedPhone = form.phone.trim();
    if (!trimmedPhone) {
      errors.phone = 'Phone number is required';
    } else if (!PHONE_REGEX.test(trimmedPhone)) {
      errors.phone = 'Phone number must be 10 to 15 numeric digits';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return null;
    }

    return {
      name: trimmedName,
      rollNumber: parsedRoll,
      email: trimmedEmail,
      department: trimmedDepartment,
      year: form.year.trim(),
      division: trimmedDivision,
      phone: trimmedPhone,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = validateClient();
    if (!payload) return;

    setSubmitting(true);
    setServerError(null);

    try {
      const response =
        mode === 'create'
          ? await studentApi.createStudent(payload)
          : await studentApi.updateStudent(initialStudent!._id, payload);

      onSuccess(response.data, mode);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors && err.errors.length > 0) {
          const mapped: Partial<Record<keyof FormState, string>> = {};
          err.errors.forEach((item) => {
            const key = item.field as keyof FormState;
            if (!mapped[key]) {
              mapped[key] = item.message;
            }
          });
          setFieldErrors((prev) => ({ ...prev, ...mapped }));
        } else if (err.status === 409) {
          if (err.message.toLowerCase().includes('email')) {
            setFieldErrors((prev) => ({ ...prev, email: err.message }));
          } else if (err.message.toLowerCase().includes('roll')) {
            setFieldErrors((prev) => ({ ...prev, rollNumber: err.message }));
          }
        }
      } else {
        setServerError('An unexpected error occurred while saving the student record.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputBaseClass =
    'mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2';

  const getFieldClass = (field: keyof FormState) =>
    `${inputBaseClass} ${
      fieldErrors[field]
        ? 'border-red-300 focus:border-red-600 focus:ring-red-600/15'
        : 'border-slate-200 focus:border-blue-700 focus:ring-blue-700/15'
    }`;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Directory</span>
        </button>

        <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-900">
          {mode === 'create' ? 'Add New Student' : 'Edit Student Record'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mode === 'create'
            ? 'All fields are validated by the Express API and stored persistently in MongoDB.'
            : `Updating record for ${initialStudent?.name} (Roll #${initialStudent?.rollNumber}).`}
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{serverError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="student-name" className="block text-sm font-medium text-slate-700">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="student-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Rahul Sharma"
              className={getFieldClass('name')}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-roll" className="block text-sm font-medium text-slate-700">
              Roll Number <span className="text-red-600">*</span>
            </label>
            <input
              id="student-roll"
              type="number"
              min={1}
              step={1}
              value={form.rollNumber}
              onChange={(e) => handleChange('rollNumber', e.target.value)}
              placeholder="e.g., 101"
              className={`${getFieldClass('rollNumber')} font-mono tabular-nums`}
            />
            {fieldErrors.rollNumber && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.rollNumber}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-email" className="block text-sm font-medium text-slate-700">
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="student-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="e.g., rahul@mitaoe.ac.in"
              className={getFieldClass('email')}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="student-department"
              className="block text-sm font-medium text-slate-700"
            >
              Department <span className="text-red-600">*</span>
            </label>
            <input
              id="student-department"
              type="text"
              list="mitaoe-departments"
              value={form.department}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="e.g., Information Technology"
              className={getFieldClass('department')}
            />
            <datalist id="mitaoe-departments">
              {COMMON_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
            {fieldErrors.department && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.department}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-year" className="block text-sm font-medium text-slate-700">
              Academic Year <span className="text-red-600">*</span>
            </label>
            <select
              id="student-year"
              value={form.year}
              onChange={(e) => handleChange('year', e.target.value)}
              className={getFieldClass('year')}
            >
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            {fieldErrors.year && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.year}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-division" className="block text-sm font-medium text-slate-700">
              Division <span className="text-red-600">*</span>
            </label>
            <input
              id="student-division"
              type="text"
              maxLength={10}
              value={form.division}
              onChange={(e) => handleChange('division', e.target.value)}
              placeholder="e.g., A"
              className={getFieldClass('division')}
            />
            {fieldErrors.division && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.division}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-phone" className="block text-sm font-medium text-slate-700">
              Phone Number <span className="text-red-600">*</span>
            </label>
            <input
              id="student-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="e.g., 9876543210"
              className={`${getFieldClass('phone')} font-mono tabular-nums`}
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            <span>
              {submitting
                ? mode === 'create'
                  ? 'Creating...'
                  : 'Saving...'
                : mode === 'create'
                  ? 'Create Student'
                  : 'Save Changes'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
