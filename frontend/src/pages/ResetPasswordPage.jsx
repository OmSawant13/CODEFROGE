import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/authApi';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: '' });
    try {
      const res = await authApi.resetPassword({ token, newPassword });
      setStatus({ type: 'success', message: res.message });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Password reset failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-xl border border-border-subtle bg-surface-secondary p-6 sm:p-8">
        <h1 className="text-xl font-bold text-content-primary">Set a new password</h1>
        <p className="mt-1 text-sm text-content-secondary">
          Paste your reset token and choose a new password.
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
            <label htmlFor="reset-token" className="block text-sm font-medium text-content-primary">
              Reset token
            </label>
            <input
              id="reset-token"
              name="token"
              type="text"
              spellCheck={false}
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="cf-input mt-1.5 font-mono text-xs"
            />
          </div>

          <div>
            <label
              htmlFor="reset-password"
              className="block text-sm font-medium text-content-primary"
            >
              New password
            </label>
            <span id="reset-password-rules" className="mt-0.5 block text-xs text-content-muted">
              Minimum 8 characters, including at least one letter and one number.
            </span>
            <div className="cf-input-group relative mt-1.5">
              <input
                id="reset-password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
                aria-describedby="reset-password-rules"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="cf-input pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-content-muted hover:text-content-primary"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-content-secondary">
          <Link to="/login" className="font-medium text-emerald-500 hover:text-emerald-400">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
