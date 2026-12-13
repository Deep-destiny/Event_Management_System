import { ArrowRight, Ticket } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border-2 border-ink bg-paperwarm px-3.5 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-coral dark:border-paper/80 dark:bg-ink dark:text-paper dark:placeholder-paper/40';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md items-center px-4 py-10">
      <div className="relative w-full">
        <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-3xl border-2 border-ink bg-mint sm:block" />
        <div className="relative rounded-3xl border-2 border-ink bg-paperwarm p-7 shadow-pop dark:bg-ink dark:shadow-[6px_6px_0_0_#f7f7f2] sm:p-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-ink dark:text-paper">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-coral">
                <Ticket className="h-5 w-5 text-ink" strokeWidth={2.5} />
              </span>
              StagePass
            </span>
            <span className="kicker text-ink/50 dark:text-paper/50">#NEW&nbsp;PASS</span>
          </div>

          <div className="my-5 border-t-2 border-dashed border-ink/25 dark:border-paper/25" />

          <h1 className="font-display text-2xl font-extrabold text-ink dark:text-paper">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-ink/60 dark:text-paper/60">
            Join StagePass for concerts, conferences, sports and theatre.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border-2 border-coraldeep bg-coral/15 px-4 py-3 text-sm font-medium text-coraldeep dark:text-coralsoft"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="register-name" className="kicker block text-ink/60 dark:text-paper/60">
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="register-email" className="kicker block text-ink/60 dark:text-paper/60">
                Email
              </label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="kicker block text-ink/60 dark:text-paper/60"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-coral px-4 py-3 font-display text-sm font-extrabold text-ink shadow-popsm transition-all hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none disabled:opacity-60 dark:border-paper"
            >
              {submitting ? 'Creating account…' : 'Create Account'}
              {!submitting && (
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={2.5}
                />
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink/60 dark:text-paper/60">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-coraldeep underline decoration-2 underline-offset-2 hover:text-coral dark:text-coralsoft"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
