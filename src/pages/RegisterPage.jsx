import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Film, Loader2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTimerRef = useRef(null);
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  if (isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }

  const validateForm = () => {
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername || !trimmedEmail || !password || !confirmPassword) {
      return 'All fields are required.';
    }
    if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
      return 'Username must be between 3 and 30 characters.';
    }
    if (!USERNAME_REGEX.test(trimmedUsername)) {
      return 'Username may only contain letters, numbers, and underscores.';
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      setSuccessMessage('');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      const trimmedEmail = email.trim().toLowerCase();
      const data = await register({
        username: username.trim(),
        email: trimmedEmail,
        password,
        confirmPassword,
      });

      setSuccessMessage(
        data?.message || 'Registration successful! Redirecting you to the login page...'
      );

      redirectTimerRef.current = setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: {
            registered: true,
            email: trimmedEmail,
          },
        });
      }, 900);
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.');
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
            Join PADAM
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Watch. Rate. Review. Build your personal cinema profile.
          </p>
        </div>

        {/* Validation / Server Error */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs leading-relaxed text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-xs leading-relaxed text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="register-username"
              className="block text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Username
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="register-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="cinephile_99"
                className="w-full rounded-xl border border-white/10 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-white/10 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-confirm"
              className="block text-xs font-semibold tracking-wider text-zinc-300 uppercase"
            >
              Confirm Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-white/10 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-600 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || Boolean(successMessage)}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/60 transition-all duration-200 hover:bg-red-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Register</span>
            )}
          </button>
        </form>

        {/* Footer Switch */}
        <p className="mt-6 text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-red-400 transition-colors hover:text-red-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
