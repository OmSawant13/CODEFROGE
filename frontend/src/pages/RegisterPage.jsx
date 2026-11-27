import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { clearAuthError, registerUser } from '../store/slices/authSlice';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await dispatch(registerUser({ username, email, password }));
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-xl border border-border-subtle bg-surface-secondary p-6 sm:p-8">
        <h1 className="text-xl font-bold text-content-primary">Create your CodeForge account</h1>
        <p className="mt-1 text-sm text-content-secondary">
          Start practicing DSA problems and competing in coding contests.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-400"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="register-username"
              className="block text-sm font-medium text-content-primary"
            >
              Username
            </label>
            <span id="username-hint" className="mt-0.5 block text-xs text-content-muted">
              3–30 characters: letters, numbers, and underscores only.
            </span>
            <input
              id="register-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              required
              minLength={3}
              maxLength={30}
              pattern="[a-zA-Z0-9_]{3,30}"
              aria-describedby="username-hint"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="om_coder"
              className="cf-input mt-1.5"
            />
            <p className="cf-error-msg mt-1.5 items-center gap-1.5 text-xs text-rose-400">
              <span>Error: Use 3–30 letters, numbers, or underscores.</span>
            </p>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-content-primary"
            >
              Email address
            </label>
            <span id="email-hint" className="mt-0.5 block text-xs text-content-muted">
              Format: you@example.com
            </span>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              enterKeyHint="next"
              required
              aria-describedby="email-hint"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="cf-input mt-1.5"
            />
            <p className="cf-error-msg mt-1.5 items-center gap-1.5 text-xs text-rose-400">
              <span>Error: Enter an email address in the format you@example.com.</span>
            </p>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-content-primary"
            >
              Password
            </label>
            <span id="password-rules" className="mt-0.5 block text-xs text-content-muted">
              Minimum 8 characters, including at least one letter and one number.
            </span>
            <div className="cf-input-group relative mt-1.5">
              <input
                id="register-password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                enterKeyHint="done"
                required
                minLength={8}
                pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
                aria-describedby="password-rules"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            <p className="cf-error-msg mt-1.5 items-center gap-1.5 text-xs text-rose-400">
              <span>Error: Password must be at least 8 characters with a letter and a number.</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-content-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-emerald-500 hover:text-emerald-400">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
