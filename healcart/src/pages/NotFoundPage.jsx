import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
        <div className="text-5xl font-extrabold text-white">404</div>
        <div className="mt-3 text-sm text-white/70">Page not found.</div>
        <Link to="/dashboard" className="mt-6 inline-block rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

