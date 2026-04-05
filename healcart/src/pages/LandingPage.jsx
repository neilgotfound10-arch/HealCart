import { useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";

function useScrollReveal(ref, { delay = 0 } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        window.setTimeout(() => {
          el.classList.add("opacity-100", "translate-y-0");
        }, delay);
        observer.disconnect();
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, ref]);
}

function FeatureCard({ title, description, accent, icon }) {
  const ref = useRef(null);
  useScrollReveal(ref, {});

  const iconBg =
    accent === "cyan"
      ? "bg-cyan-500/15 text-cyan-200"
      : accent === "purple"
      ? "bg-purple-500/15 text-purple-200"
      : "bg-emerald-500/15 text-emerald-200";

  return (
    <div
      ref={ref}
      className="opacity-0 translate-y-5 transition-all duration-700 will-change-transform rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur hover:scale-[1.02] hover:border-white/20"
    >
      <div className="flex items-start gap-4">
        <div className={`rounded-2xl p-3 ${iconBg}`}>{icon}</div>
        <div>
          <div className="text-lg font-bold text-white">{title}</div>
          <div className="mt-2 text-sm leading-relaxed text-white/70">{description}</div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_55%)]" />
        <div className="absolute -left-40 top-10 pointer-events-none h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute -right-40 top-40 pointer-events-none h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/70">
              Smart Healthcare + Medicine Management
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-sky-100">College Project</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-6xl">
              HealCart: Your health, your schedule, your safe medicines.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              Track health records, manage medication schedules, analyze your health score, auto-generate
              monthly kits, and get expiry reminders with one smart inventory box.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => nav("/login")}
                className="rounded-2xl bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 border border-white/15"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => nav("/signup")}
                className="rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400"
              >
                Sign Up
              </button>
            </div>

            <div className="mt-10 grid w-full grid-cols-1 gap-4 md:grid-cols-3">
              <FeatureCard
                title="Expiry Tracker"
                description="Green safe, yellow near expiry, red expiring soon. 7-day reminders with smart reorder prompt."
                accent="cyan"
                icon="⏳"
              />
              <FeatureCard
                title="Medicine Calendar"
                description="Track daily doses and completion status (demo UI connected to profile + inventory)."
                accent="purple"
                icon="🗓️"
              />
              <FeatureCard
                title="Monthly Health Kit"
                description="Auto-generate next month medicines from ongoing treatment or health profile suggestions."
                accent="emerald"
                icon="📦"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-10">
          <div className="text-xl font-bold">Demo-ready flow</div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-4">
              <div className="text-sm text-white/70">1. Create account</div>
              <div className="mt-2 text-sm font-semibold">JWT protected pages</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-4">
              <div className="text-sm text-white/70">2. Add meds to inventory</div>
              <div className="mt-2 text-sm font-semibold">Auto expiry dates</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-4">
              <div className="text-sm text-white/70">3. Get expiry reminders</div>
              <div className="mt-2 text-sm font-semibold">Toast alerts in UI</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

