import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

export function LoginPage() {
  const { user, login, register } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [mode, setMode] = useState<'login' | 'register'>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  function changeMode(nextMode: 'login' | 'register') {
    setMode(nextMode);
    setError(null);
    setSearchParams(nextMode === 'register' ? { mode: 'register' } : {}, { replace: true });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ email, password, name });
      }
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const fieldClass =
    'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10';

  return (
    <main className="grid min-h-screen bg-[#f7f7f0] md:grid-cols-2">
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-800 text-xl font-extrabold text-white">
              M
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-emerald-950">
                Mkulima MSmart
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[.22em] text-emerald-700">
                Smarter farming
              </span>
            </span>
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-emerald-700">
              Your farm, better understood
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              {mode === 'register' ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-3 text-sm leading-6 text-stone-500">
              {mode === 'register'
                ? 'Get started with tools to manage your farm and monitor your crops.'
                : 'Sign in to continue managing your farm and monitoring your crops.'}
            </p>
          </div>

          <div className="mb-7 grid grid-cols-2 rounded-xl bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => changeMode('register')}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => changeMode('login')}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Sign in
            </button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <label className="block space-y-2">
                <span className="text-sm font-semibold text-stone-700">Full name</span>
                <input
                  className={fieldClass}
                  placeholder="Enter your name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-stone-700">Email address</span>
              <input
                className={fieldClass}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-stone-700">Password</span>
              <input
                className={fieldClass}
                type="password"
                placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={mode === 'register' ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy
                ? 'Please wait...'
                : mode === 'register'
                  ? 'Create my account'
                  : 'Sign in to your farm'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-stone-500">
            {mode === 'register' ? 'Already have an account?' : 'New to Mkulima MSmart?'}{' '}
            <button
              type="button"
              onClick={() => changeMode(mode === 'register' ? 'login' : 'register')}
              className="font-bold text-emerald-800 hover:underline"
            >
              {mode === 'register' ? 'Sign in' : 'Create an account'}
            </button>
          </p>

          <Link
            to="/"
            className="mt-10 block text-center text-xs font-semibold text-stone-400 hover:text-emerald-800"
          >
            ← Back to home
          </Link>
        </div>
      </section>

      <section className="relative hidden min-h-screen overflow-hidden bg-emerald-950 md:block">
        <img
          src="/images/farmer-maize-inspection.jpg"
          alt="Farmer inspecting a maize crop in the field"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/20 to-emerald-950/10" />
        <div className="absolute bottom-0 left-0 right-0 p-10 text-white lg:p-14">
          <span className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide backdrop-blur">
            BUILT FOR MODERN AFRICAN FARMING
          </span>
          <h2 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight lg:text-5xl">
            Know your crops. Understand your fields. Grow with confidence.
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/80">
            Bring farm records, crop observations and drone-assisted monitoring together in one workspace.
          </p>
          <p className="mt-10 text-xs font-medium text-white/60">
            Mkulima MSmart · Supporting better farming in Kenya
          </p>
        </div>
      </section>
    </main>
  );
}
