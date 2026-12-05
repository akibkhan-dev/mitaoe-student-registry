import { useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, RotateCcw, Save } from 'lucide-react';
import {
  getApiBaseUrl,
  getDefaultApiBaseUrl,
  resetApiBaseUrl,
  setApiBaseUrl,
  studentApi,
} from '../services/api';
import type { HealthResponse } from '../types/student';

interface SettingsViewProps {
  health: HealthResponse | null;
  onHealthUpdated: (health: HealthResponse | null) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function SettingsView({
  health,
  onHealthUpdated,
  onNotify,
}: SettingsViewProps) {
  const [baseUrlInput, setBaseUrlInput] = useState(getApiBaseUrl());
  const [testing, setTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);

  const defaultUrl = getDefaultApiBaseUrl();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = baseUrlInput.trim();

    if (trimmed && !/^https?:\/\/.+/.test(trimmed)) {
      setTestError('Base URL must start with http:// or https:// (or leave blank for same-origin).');
      return;
    }

    setApiBaseUrl(trimmed);
    setTestError(null);
    onNotify('success', 'API Base URL saved. Verifying connection...');
    await handleTestConnection(trimmed);
  };

  const handleReset = async () => {
    const resetVal = resetApiBaseUrl();
    setBaseUrlInput(resetVal);
    setTestError(null);
    onNotify('info', 'API Base URL reset to default.');
    await handleTestConnection(resetVal);
  };

  const handleTestConnection = async (urlOverride?: string) => {
    setTesting(true);
    setTestError(null);
    try {
      const result = await studentApi.getHealth(
        urlOverride !== undefined ? urlOverride : baseUrlInput
      );
      onHealthUpdated(result);
      onNotify(
        result.database === 'connected' ? 'success' : 'info',
        `API reachable (Database: ${result.database})`
      );
    } catch (err) {
      onHealthUpdated(null);
      const msg = err instanceof Error ? err.message : 'Unable to reach API';
      setTestError(msg);
      onNotify('error', msg);
    } finally {
      setTesting(false);
    }
  };

  const isDbConnected = health?.database === 'connected';

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
          Settings &amp; Connection
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure the REST API endpoint URL and monitor live Express &amp; MongoDB status.
        </p>
      </div>

      {/* API Base URL Configuration */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            API Base URL Configuration
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Leave empty to use the current origin (recommended for local Express + Vite dev). For
            Vercel deployments pointing to Render, configure{' '}
            <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">VITE_API_URL</code> or
            enter your deployed Render URL below.
          </p>
        </div>

        <div>
          <label htmlFor="api-base-url" className="block text-sm font-medium text-slate-700">
            Backend Base URL
          </label>
          <input
            id="api-base-url"
            type="text"
            value={baseUrlInput}
            onChange={(e) => {
              setBaseUrlInput(e.target.value);
              setTestError(null);
            }}
            placeholder={defaultUrl || 'Same origin (e.g., https://your-service.onrender.com)'}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
          />
        </div>

        {testError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{testError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={testing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            <span>Save URL</span>
          </button>

          <button
            type="button"
            disabled={testing}
            onClick={() => handleTestConnection()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
            <span>Test Connection</span>
          </button>

          <button
            type="button"
            disabled={testing}
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Default</span>
          </button>
        </div>
      </form>

      {/* Database & API Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Live Backend &amp; Database Status
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">REST API Server</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
              {health ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">Running ({health.status})</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-red-700">Unreachable</span>
                </>
              )}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">MongoDB Atlas</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
              {isDbConnected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">Connected (student_management)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span className="text-amber-700">
                    {health ? health.database : 'Disconnected'}
                  </span>
                </>
              )}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Application Version</dt>
            <dd className="mt-1 font-mono text-sm text-slate-800 tabular-nums">
              {health?.version ? `v${health.version}` : '—'}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Server Timestamp</dt>
            <dd className="mt-1 font-mono text-xs text-slate-700 tabular-nums">
              {health?.timestamp || '—'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Application Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Application Information
        </h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500">Institution</dt>
            <dd className="font-medium text-slate-900">
              MIT Academy of Engineering, Alandi, Pune
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500">Subject &amp; Assignment</dt>
            <dd className="font-medium text-slate-900">
              Full Stack Development Lab · Assignment 6
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500">Backend Stack</dt>
            <dd className="text-slate-800">Node.js, Express.js, MongoDB Atlas, Mongoose</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500">Frontend Stack</dt>
            <dd className="text-slate-800">React, TypeScript, Vite, Tailwind CSS, Lucide Icons</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-slate-500">API Testing &amp; Hosting</dt>
            <dd className="text-slate-800">Postman Collection · Render (API) · Vercel (UI)</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
