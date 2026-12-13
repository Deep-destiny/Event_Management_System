import { ArrowRight, Drama, Mic2, Music2, Ticket, Trophy } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { Flame } from '../components/Flame';
import { getCategoryTheme } from '../lib/categoryTheme';
import { useAuth } from '../context/AuthContext';

const CATEGORY_BLOCKS = [
  { label: 'Concerts', icon: Music2, className: 'bg-coral text-ink -rotate-2' },
  { label: 'Conferences', icon: Mic2, className: 'bg-irissoft text-ink rotate-1' },
  { label: 'Sports', icon: Trophy, className: 'bg-lime text-ink rotate-2' },
  { label: 'Theatre', icon: Drama, className: 'bg-blush text-ink -rotate-1' },
];

const HIGHLIGHTS = [
  ['Live', 'seat counts'],
  ['4', 'kinds of night out'],
  ['1', 'pass for all of it'],
];

const MARQUEE_ITEMS = [
  'Concerts',
  'Conferences',
  'Sports',
  'Theatre',
  'Live seat counts',
  'Admit one',
  'Front row',
  'Doors open soon',
];

const LINE_UP = [
  {
    category: 'concert',
    title: 'Concerts',
    blurb: 'Loud rooms, big choruses, lights down.',
    tilt: '-rotate-1',
    artClass: 'h-44 rotate-[16deg]',
  },
  {
    category: 'conference',
    title: 'Conferences',
    blurb: 'Sharp talks and the people worth meeting.',
    tilt: 'rotate-1',
    artClass: 'h-40 rotate-[12deg]',
  },
  {
    category: 'sports',
    title: 'Sports',
    blurb: 'Finals, rivalries and last-minute winners.',
    tilt: '-rotate-1',
    artClass: 'h-36',
  },
  {
    category: 'theatre',
    title: 'Theatre',
    blurb: 'Curtain up on drama, comedy and revivals.',
    tilt: 'rotate-1',
    artClass: 'h-32',
  },
];

const STEPS = [
  {
    title: 'Find your night',
    body: 'Search by name, venue, date or price, or jump straight to a category.',
  },
  {
    title: 'Grab your seats',
    body: 'Seat counts are live, so what you see is what is actually left.',
  },
  {
    title: 'Keep your pass',
    body: 'Every booking lands in My Bookings, ready for when the doors open.',
  },
];

const BAND_FLAMES = [52, 84, 40, 96, 60, 76, 44, 90, 56, 80, 42, 94, 64, 72];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border-2 border-ink bg-paperwarm px-3.5 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-coral dark:border-paper/80 dark:bg-ink dark:text-paper dark:placeholder-paper/40';

  return (
    <div>
      {/* ================= Hero ================= */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-7">
          <p className="kicker inline-flex items-center gap-2 text-coraldeep">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-coral" />
            Live Box Office · Est. Tonight
          </p>

          <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.95] text-ink dark:text-paper sm:text-6xl lg:text-[4rem]">
            Book the
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">night</span>
              <span className="absolute -bottom-1 left-0 z-0 h-4 w-full -rotate-1 bg-coral sm:h-5" />
            </span>{' '}
            before
            <br />
            it <span className="text-stroke">sells out.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-ink/70 dark:text-paper/70">
            StagePass is your front-row pass to concerts, conferences, sports and theatre — live
            seat counts, clear prices, no queue.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {CATEGORY_BLOCKS.map(({ label, icon: Icon, className }) => (
              <span
                key={label}
                className={`inline-flex items-center gap-2 rounded-xl border-2 border-ink px-3.5 py-2 font-display text-sm font-bold shadow-popsm transition-transform hover:-translate-y-0.5 hover:rotate-0 ${className}`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.5} />
                {label}
              </span>
            ))}
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {HIGHLIGHTS.map(([big, label]) => (
              <div key={label}>
                <dt className="font-display text-3xl font-extrabold text-ink dark:text-paper">
                  {big}
                </dt>
                <dd className="kicker mt-0.5 text-ink/50 dark:text-paper/50">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Sign-in card, styled as a ticket stub */}
        <div id="signin" className="scroll-mt-24 lg:col-span-5">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-3xl border-2 border-ink bg-sun sm:block" />

            <div className="relative rounded-3xl border-2 border-ink bg-paperwarm p-7 shadow-pop dark:bg-ink dark:shadow-[6px_6px_0_0_#f7f7f2] sm:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-ink dark:text-paper">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-coral">
                    <Ticket className="h-5 w-5 text-ink" strokeWidth={2.5} />
                  </span>
                  StagePass
                </span>
                <span className="kicker text-ink/50 dark:text-paper/50">#ADMIT&nbsp;ONE</span>
              </div>

              <div className="my-5 border-t-2 border-dashed border-ink/25 dark:border-paper/25" />

              <h2 className="font-display text-2xl font-extrabold text-ink dark:text-paper">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-ink/60 dark:text-paper/60">
                Sign in to grab seats and manage your passes.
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
                  <label
                    htmlFor="login-email"
                    className="kicker block text-ink/60 dark:text-paper/60"
                  >
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="kicker block text-ink/60 dark:text-paper/60"
                  >
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-coral px-4 py-3 font-display text-sm font-extrabold text-ink shadow-popsm transition-all hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none disabled:opacity-60 dark:border-paper"
                >
                  {submitting ? 'Signing in…' : 'Sign In'}
                  {!submitting && (
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-ink/60 dark:text-paper/60">
                New to StagePass?{' '}
                <Link
                  to="/register"
                  className="font-bold text-coraldeep underline decoration-2 underline-offset-2 hover:text-coral dark:text-coralsoft"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Marquee ================= */}
      <div className="overflow-hidden border-y-2 border-ink bg-ink py-3 dark:border-paper dark:bg-paper">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={i}
              className="font-display text-sm font-bold uppercase tracking-wide text-paper dark:text-ink"
            >
              <span className="mr-8 text-coral">✦</span>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ================= The line-up ================= */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="kicker text-coraldeep">01 · The line-up</p>
        <h2 className="mt-3 max-w-xl font-display text-4xl font-extrabold leading-none text-ink dark:text-paper sm:text-5xl">
          Four ways to spend a night.
        </h2>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {LINE_UP.map((item) => {
            const theme = getCategoryTheme(item.category);
            const { Art } = theme;
            return (
              <article
                key={item.title}
                className={`group flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paperwarm shadow-popsm transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 hover:shadow-pop dark:border-paper/80 dark:bg-ink dark:shadow-[3px_3px_0_0_#f7f7f2] ${item.tilt}`}
              >
                <div
                  className={`flex h-48 items-center justify-center border-b-2 border-ink text-ink ${theme.block}`}
                  style={theme.pattern}
                >
                  <Art
                    className={`w-auto transition-transform duration-300 group-hover:scale-110 ${item.artClass}`}
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-xl font-extrabold text-ink dark:text-paper">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-ink/65 dark:text-paper/65">{item.blurb}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ================= How it works ================= */}
      <section className="border-y-2 border-ink bg-paperalt/70 dark:border-paper/80 dark:bg-ink/70">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <p className="kicker text-coraldeep">02 · How it works</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold leading-none text-ink dark:text-paper sm:text-5xl">
            Three steps to the front row.
          </h2>

          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="text-stroke font-display text-7xl font-extrabold leading-none">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 font-display text-xl font-extrabold text-ink dark:text-paper">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65 dark:text-paper/65">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= Closing band, on fire ================= */}
      <section className="relative overflow-hidden bg-ink px-4 pb-28 pt-20 text-center text-paper sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-3 flex items-end justify-around"
        >
          {BAND_FLAMES.map((height, i) => (
            <Flame
              key={i}
              speed={0.8 + (i % 4) * 0.12}
              delay={(i % 5) * 0.17}
              style={{ height, width: height * 0.72 }}
            />
          ))}
        </div>

        <div className="relative">
          <p className="kicker text-sun">03 · Don&apos;t wait</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-extrabold leading-none sm:text-6xl">
            The best seats go first.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-paper/70">
            Top sellers and shows that are nearly sold out are marked with a flame, so you always
            know what to book first.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-xl border-2 border-paper bg-coral px-5 py-3 font-display text-sm font-extrabold text-ink shadow-[4px_4px_0_0_#f7f7f2] transition-all hover:-translate-y-0.5"
            >
              Get your pass
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                strokeWidth={2.5}
              />
            </Link>
            <a
              href="#signin"
              className="rounded-xl border-2 border-paper/70 px-5 py-3 font-display text-sm font-extrabold text-paper transition hover:bg-paper hover:text-ink"
            >
              I have an account
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-ink bg-paper px-4 py-6 text-center dark:border-paper/80 dark:bg-inkdeep">
        <p className="kicker text-ink/50 dark:text-paper/50">
          StagePass · Built for the front row
        </p>
      </footer>
    </div>
  );
}
