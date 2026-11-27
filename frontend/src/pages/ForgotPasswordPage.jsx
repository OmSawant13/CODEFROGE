import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { authApi } from '../api/authApi';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: null, message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: '' });
    try {
      const res = await authApi.forgotPassword({ email });
      setStatus({ type: 'success', message: res.message });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Unable to process request.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-xl border border-border-subtle bg-surface-secondary p-6 sm:p-8">
        <h1 className="text-xl font-bold text-content-primary">Reset your password</h1>
        <p className="mt-1 text-sm text-content-secondary">
          Enter your registered email address to request a password reset token.
        </p>

        {status.message && (
          <div
            role="alert"
            className={`mt-4 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${
              status.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block text-sm font-medium text-content-primary"
            >
              Email address
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              enterKeyHint="done"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="cf-input mt-1.5"
            />
            <p className="cf-error-msg mt-1.5 items-center gap-1.5 text-xs text-rose-400">
              <span>Error: Enter a valid email address.</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Sending request...' : 'Request Reset Token'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs text-content-secondary">
          <Link to="/login" className="hover:text-content-primary">
            Back to Sign In
          </Link>
          <Link to="/reset-password" className="text-emerald-500 hover:text-emerald-400">
            Have a reset token?
          </Link>
        </div>
      </div>
    </div>
  );
}
