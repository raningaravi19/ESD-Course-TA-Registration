import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/client';

export default function LoginPage() {
  const { user, loading, authError, clearAuthError, loginWithGoogle } = useAuth();
  const [oauthConfigured, setOauthConfigured] = useState(true);

  useEffect(() => {
    let mounted = true;
    authApi
      .getStatus()
      .then((res) => {
        if (mounted) {
          setOauthConfigured(Boolean(res.data?.googleOAuthConfigured));
        }
      })
      .catch(() => {
        // Ignore if backend is starting up
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!loading && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/faculty'} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Informational Panel */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <GraduationCap className="h-4 w-4" />
            Academic ERP · Use Case 2.4
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Course TA Registration Portal
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Streamlined Teaching Assistant registration and course allocation powered by Google
            OAuth 2.0 and Role-Based Access Control (RBAC).
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white/80 p-4 shadow-sm">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Faculty (Normal User)</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  View only the courses you teach, search eligible students by roll number or CGPA,
                  register TAs, and manage existing TA allocations.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white/80 p-4 shadow-sm">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">University Admin</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Full university oversight: manage faculty-to-course assignments, inspect all
                  students, and audit all course TA allocations.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Sign in to Academic ERP</h2>
                <p className="text-sm text-slate-500">Authenticate using your Google account</p>
              </div>
            </div>

            {authError ? (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-950"
              >
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-rose-900">
                        {authError.title || 'Access Denied'}
                      </span>
                      {authError.status ? (
                        <span className="rounded bg-rose-200 px-1.5 py-0.5 text-xs font-bold text-rose-900">
                          HTTP {authError.status}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm leading-snug text-rose-800">{authError.message}</p>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      className="mt-2 text-xs font-semibold text-rose-700 underline hover:text-rose-900"
                    >
                      Dismiss alert
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {!oauthConfigured ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold text-amber-900">
                      Google OAuth Client Credentials Not Configured
                    </p>
                    <p className="mt-1 text-amber-800">
                      Set <code className="rounded bg-amber-100 px-1">GOOGLE_CLIENT_ID</code> and{' '}
                      <code className="rounded bg-amber-100 px-1">GOOGLE_CLIENT_SECRET</code> in{' '}
                      <code className="rounded bg-amber-100 px-1">backend/.env</code> before signing
                      in.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mt-6">
              <button
                type="button"
                onClick={loginWithGoogle}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {/* Official Google G SVG */}
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Users className="h-4 w-4 text-indigo-600" />
                Role-Based Access Policy
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>
                  <strong>Admin:</strong> Email matching <code className="text-slate-800">ADMIN_EMAIL</code>
                </li>
                <li>
                  <strong>Faculty:</strong> Registered email in the <code className="text-slate-800">employees</code> table
                </li>
                <li>
                  <strong>Unregistered emails:</strong> Automatically denied with{' '}
                  <span className="font-semibold text-rose-700">403 Forbidden</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
