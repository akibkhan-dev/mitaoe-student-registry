import { useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { studentApi } from '../services/api';

interface EndpointDoc {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  statusCodes: string;
  exampleRequest?: string;
  exampleResponse: string;
}

const ENDPOINTS: EndpointDoc[] = [
  {
    id: 'health',
    method: 'GET',
    path: '/api/health',
    description:
      'Returns API status, live MongoDB Atlas connection status, server ISO timestamp, and application version.',
    statusCodes: '200 OK',
    exampleResponse: JSON.stringify(
      {
        success: true,
        status: 'ok',
        message: 'Student Management API is running',
        database: 'connected',
        timestamp: '2026-12-05T12:30:00.000Z',
        version: '1.0.0',
      },
      null,
      2
    ),
  },
  {
    id: 'create',
    method: 'POST',
    path: '/api/students',
    description:
      'Validates all required student fields and creates a new student document in MongoDB.',
    statusCodes: '201 Created · 400 Bad Request · 409 Conflict',
    exampleRequest: JSON.stringify(
      {
        name: 'Rahul Sharma',
        rollNumber: 101,
        email: 'rahul@mitaoe.ac.in',
        department: 'Information Technology',
        year: 'Second Year',
        division: 'A',
        phone: '9876543210',
      },
      null,
      2
    ),
    exampleResponse: JSON.stringify(
      {
        success: true,
        message: 'Student created successfully',
        data: {
          _id: '665f1a2b3c4d5e6f7a8b9c0d',
          name: 'Rahul Sharma',
          rollNumber: 101,
          email: 'rahul@mitaoe.ac.in',
          department: 'Information Technology',
          year: 'Second Year',
          division: 'A',
          phone: '9876543210',
          createdAt: '2026-12-05T12:30:00.000Z',
          updatedAt: '2026-12-05T12:30:00.000Z',
        },
      },
      null,
      2
    ),
  },
  {
    id: 'list',
    method: 'GET',
    path: '/api/students',
    description:
      'Retrieves student records with pagination (?page=1&limit=10), search (?search=Rahul), department filter (?department=...), year filter (?year=...), and sorting (?sortBy=name&order=asc).',
    statusCodes: '200 OK · 503 Unavailable',
    exampleResponse: JSON.stringify(
      {
        success: true,
        message: 'Students retrieved successfully',
        count: 1,
        pagination: {
          totalRecords: 1,
          currentPage: 1,
          totalPages: 1,
          limit: 10,
        },
        data: [
          {
            _id: '665f1a2b3c4d5e6f7a8b9c0d',
            name: 'Rahul Sharma',
            rollNumber: 101,
            email: 'rahul@mitaoe.ac.in',
            department: 'Information Technology',
            year: 'Second Year',
            division: 'A',
            phone: '9876543210',
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'stats',
    method: 'GET',
    path: '/api/students/stats',
    description:
      'Aggregates total students, department counts, year-wise distribution, recently added students, and recent activity.',
    statusCodes: '200 OK · 503 Unavailable',
    exampleResponse: JSON.stringify(
      {
        success: true,
        message: 'Student statistics retrieved successfully',
        data: {
          totalStudents: 12,
          departmentCount: 4,
          yearCount: 3,
          departmentStats: [{ department: 'Information Technology', count: 5 }],
          yearStats: [{ year: 'Second Year', count: 6 }],
          recentStudents: [],
          recentActivity: [],
        },
      },
      null,
      2
    ),
  },
  {
    id: 'get-one',
    method: 'GET',
    path: '/api/students/:id',
    description: 'Fetches a single student record using its 24-character MongoDB ObjectId.',
    statusCodes: '200 OK · 400 Invalid ID · 404 Not Found',
    exampleResponse: JSON.stringify(
      {
        success: true,
        message: 'Student retrieved successfully',
        data: {
          _id: '665f1a2b3c4d5e6f7a8b9c0d',
          name: 'Rahul Sharma',
          rollNumber: 101,
          email: 'rahul@mitaoe.ac.in',
          department: 'Information Technology',
          year: 'Second Year',
          division: 'A',
          phone: '9876543210',
        },
      },
      null,
      2
    ),
  },
  {
    id: 'update',
    method: 'PUT',
    path: '/api/students/:id',
    description:
      'Validates and updates an existing student record safely with partial or full updates.',
    statusCodes: '200 OK · 400 Invalid Input · 404 Not Found · 409 Conflict',
    exampleRequest: JSON.stringify(
      {
        name: 'Rahul Sharma Updated',
        department: 'Computer Science',
        year: 'Third Year',
      },
      null,
      2
    ),
    exampleResponse: JSON.stringify(
      {
        success: true,
        message: 'Student updated successfully',
        data: {
          _id: '665f1a2b3c4d5e6f7a8b9c0d',
          name: 'Rahul Sharma Updated',
          rollNumber: 101,
          email: 'rahul@mitaoe.ac.in',
          department: 'Computer Science',
          year: 'Third Year',
          division: 'A',
          phone: '9876543210',
        },
      },
      null,
      2
    ),
  },
  {
    id: 'delete',
    method: 'DELETE',
    path: '/api/students/:id',
    description: 'Deletes a student document permanently from MongoDB by ObjectId.',
    statusCodes: '200 OK · 400 Invalid ID · 404 Not Found',
    exampleResponse: JSON.stringify(
      {
        success: true,
        message: 'Student deleted successfully',
        data: {
          _id: '665f1a2b3c4d5e6f7a8b9c0d',
          name: 'Rahul Sharma Updated',
          rollNumber: 101,
        },
      },
      null,
      2
    ),
  },
];

const METHOD_COLOR: Record<EndpointDoc['method'], string> = {
  GET: 'text-sky-700',
  POST: 'text-emerald-700',
  PUT: 'text-amber-700',
  DELETE: 'text-red-700',
};

export function ApiDocsView() {
  const [selectedId, setSelectedId] = useState<string>('create');
  const [liveOutput, setLiveOutput] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const selected = ENDPOINTS.find((ep) => ep.id === selectedId) || ENDPOINTS[0];

  const handleTestHealth = async () => {
    setTesting(true);
    try {
      const res = await studentApi.getHealth();
      setLiveOutput(JSON.stringify(res, null, 2));
    } catch (err) {
      setLiveOutput(
        JSON.stringify(
          { success: false, message: err instanceof Error ? err.message : 'Request failed' },
          null,
          2
        )
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            REST API Documentation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reference specification for all endpoints tested via Postman and consumed by this
            dashboard.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTestHealth}
          disabled={testing}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          <Play className="h-3.5 w-3.5" />
          <span>{testing ? 'Checking...' : 'Run Live /api/health'}</span>
        </button>
      </div>

      {liveOutput && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Live Response: GET /api/health</span>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100 leading-relaxed">
            {liveOutput}
          </pre>
        </div>
      )}

      {/* Endpoints Reference Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 pl-5 pr-3">Method</th>
                <th className="py-3.5 px-3">Endpoint</th>
                <th className="py-3.5 px-3">Description</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ENDPOINTS.map((ep) => {
                const isSelected = ep.id === selected.id;
                return (
                  <tr
                    key={ep.id}
                    className={
                      isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/80 transition-colors'
                    }
                  >
                    <td
                      className={`py-3.5 pl-5 pr-3 font-mono text-xs font-bold whitespace-nowrap ${METHOD_COLOR[ep.method]}`}
                    >
                      {ep.method}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                      {ep.path}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600">{ep.description}</td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedId(ep.id)}
                        className={`text-xs font-medium ${
                          isSelected
                            ? 'text-blue-700 underline underline-offset-4'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {isSelected ? 'Viewing' : 'Examples'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Endpoint Example Request & Response */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className={`font-mono text-sm font-bold ${METHOD_COLOR[selected.method]}`}>
              {selected.method}
            </span>
            <code className="font-mono text-sm font-semibold text-slate-900">
              {selected.path}
            </code>
          </div>
          <span className="font-mono text-xs text-slate-500">{selected.statusCodes}</span>
        </div>

        <p className="text-sm text-slate-600">{selected.description}</p>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-700">Example Request Body</h3>
            {selected.exampleRequest ? (
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100 leading-relaxed">
                {selected.exampleRequest}
              </pre>
            ) : (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
                No request body required for this endpoint.
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-700">Example JSON Response</h3>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100 leading-relaxed">
              {selected.exampleResponse}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
