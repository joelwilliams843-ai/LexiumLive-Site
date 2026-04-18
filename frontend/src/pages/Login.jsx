import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, ArrowLeft, Lock } from "lucide-react";
import Logo from "@/components/site/Logo";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";
import { IMAGES } from "@/data/content";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email.trim().toLowerCase(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[--ll-bg]" data-testid="login-page">
      {/* Left pane — form */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col px-6 md:px-14 py-10">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Lexium Live home" data-testid="login-logo-link">
            <Logo height={52} />
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-[--ll-ink-soft] hover:text-[--ll-navy]" data-testid="login-back-link">
            <ArrowLeft size={14} /> Back to site
          </Link>
        </div>

        <div className="flex-1 flex items-center">
          <div className="w-full max-w-md mx-auto">
            <div className="ll-eyebrow">Operations Portal</div>
            <h1 className="ll-display mt-5 text-[40px] md:text-[52px] leading-[1.03] text-[--ll-ink]">
              Sign in.
            </h1>
            <p className="mt-4 text-[15px] text-[--ll-ink-soft] leading-[1.6]">
              Access bookings, artists, events, riders, and reporting for Lexium Live.
            </p>

            <form onSubmit={onSubmit} className="mt-12" data-testid="login-form" noValidate>
              <div>
                <label className="ll-label" htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@lexiumlive.com"
                  className="ll-input"
                  data-testid="login-input-email"
                />
              </div>
              <div className="mt-6">
                <label className="ll-label" htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="ll-input"
                  data-testid="login-input-password"
                />
              </div>

              {error && (
                <p className="mt-6 text-[13px] text-red-700" data-testid="login-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="ll-btn ll-btn-primary ll-btn-lg w-full mt-10 disabled:opacity-60 disabled:cursor-not-allowed"
                data-testid="login-submit"
              >
                {busy ? "Signing in…" : "Sign in"}
                <ArrowUpRight size={17} strokeWidth={1.8} />
              </button>
            </form>

            <div className="mt-10 p-5 border border-dashed border-[--ll-line] rounded-sm" data-testid="login-demo-hint">
              <div className="flex items-center gap-2 text-[11px] tracking-[0.24em] uppercase font-semibold text-[--ll-navy]">
                <Lock size={13} /> Demo Credentials
              </div>
              <div className="mt-3 text-[13px] text-[--ll-ink-soft] leading-[1.6]">
                <div><span className="text-[--ll-ink] font-medium">Admin</span> — admin@lexiumlive.com / LexiumAdmin!2026</div>
                <div><span className="text-[--ll-ink] font-medium">Staff</span> — staff@lexiumlive.com / LexiumStaff!2026</div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[12px] text-[--ll-ink-muted] tracking-[0.14em] uppercase">
          © {new Date().getFullYear()} Lexium Live, Inc. — All access monitored.
        </p>
      </div>

      {/* Right pane — imagery */}
      <div className="hidden lg:block lg:col-span-6 xl:col-span-7 relative overflow-hidden">
        <img
          src={IMAGES.stageLights}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[--ll-navy-900]/80 via-[--ll-navy-900]/65 to-[--ll-navy]/70" />
        <div className="absolute inset-0 ll-noise" />
        <div className="relative z-10 h-full flex flex-col justify-between p-14">
          <div className="ll-eyebrow !text-white/60">Lexium Live · Operations</div>
          <div className="max-w-xl">
            <p className="ll-display text-white text-[36px] md:text-[56px] leading-[1.05]">
              &ldquo;Focused on the fans — <span className="italic">and giving them what they want.&rdquo;</span>
            </p>
            <div className="mt-10 flex items-center gap-4 text-white/70 text-[12px] tracking-[0.24em] uppercase font-semibold">
              <span>40+ Years</span>
              <span className="w-1 h-1 rounded-full bg-white/40" />
              <span>National · International</span>
              <span className="w-1 h-1 rounded-full bg-white/40" />
              <span>Concerts · Festivals</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
