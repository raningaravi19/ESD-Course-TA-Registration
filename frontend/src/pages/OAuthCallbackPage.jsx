import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function OAuthCallbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { completeOAuthWithToken, setOAuthFailure } = useAuth();
  const [errorState, setErrorState] = useState(null);
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
    const queryParams = new URLSearchParams(location.search);

    const token = hashParams.get('token') || queryParams.get('token');
    const error = queryParams.get('error');
    const status = queryParams.get('status');
    const message = queryParams.get('message');

    // Clean sensitive token/params from browser URL immediately
    window.history.replaceState({}, document.title, '/oauth/callback');

    if (error) {
      const parsedStatus = Number(status) || (error === 'forbidden' ? 403 : 401);
      const parsedMessage =
        message ||
        'Access denied: Your Google account is not authorized to access Academic ERP.';
      setOAuthFailure(parsedStatus, parsedMessage);
      setErrorState({ status: parsedStatus, message: parsedMessage });
      return;
    }

    if (!token) {
      const msg = 'Missing authentication token in OAuth callback.';
      setOAuthFailure(401, msg);
      setErrorState({ status: 401, message: msg });
      return;
    }

    completeOAuthWithToken(token).then((user) => {
      if (user) {
        navigate(user.role === 'ADMIN' ? '/admin' : '/faculty', { replace: true });
      } else {
        setErrorState({
          status: 401,
          message: 'Unable to validate your session token. Please sign in again.',
        });
      }
    });
  }, [location, navigate, completeOAuthWithToken, setOAuthFailure]);

  if (errorState) {
    const isForbidden = errorState.status === 403;
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
            HTTP {errorState.status} · {isForbidden ? 'Forbidden' : 'Unauthorized'}
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            {isForbidden ? 'Access Denied' : 'Authentication Failed'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{errorState.message}</p>
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In (Try Another Account)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="text-sm font-medium text-slate-600">
          Completing Google OAuth 2.0 sign-in...
        </p>
      </div>
    </div>
  );
}
