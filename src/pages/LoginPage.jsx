import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Film, Info, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState(() => location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const justRegistered = Boolean(location.state?.registered);
  const infoMessage = location.state?.message || '';
  const redirectTarget = location.state?.from || '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await login({ email: trimmedEmail, password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-red-600/12 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#111115]/95 p-7 shadow-2xl shadow-black/70 backdrop-blur-xl sm:p-9">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-red-600/40 bg-red-600/15 text-red-500">
            <Film className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white">
            Welcome back to PADAM
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Sign in to track films, rate movies, and share reviews.
          </p>
        </div>

        {/* Redirect Prompt Banner (e.g., Write a Review while logged out) */}
        {infoMessage && !error && (
          <div
            role="status"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-amber-200"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* Post-Registration Success Banner */}
        {justRegistered && !error && (
          <div
            role="status"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-xs leading-relaxed text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>Account created successfully! Please sign in with your credentials.</span>
          </div>
        )}

        {/* Auth Error Banner */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs leading-relaxed text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#08080a] py-3 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/10 bg-[#08080a] py-3 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/60 transition-all duration-200 hover:bg-red-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>
        </form>

        {/* Footer Switch */}
        <p className="mt-6 text-center text-sm text-zinc-400">
          Don’t have an account?{' '}
          <Link to="/register" className="font-semibold text-red-400 transition-colors hover:text-red-300">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
