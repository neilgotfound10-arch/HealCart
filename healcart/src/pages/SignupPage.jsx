import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

export default function SignupPage() {
  const nav = useNavigate();
  const { signup } = useAuth();
  const { pushToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signup({ name, email, password });
      pushToast({ type: "success", title: "Account created", message: "Signup successful." });
      nav("/profile");
    } catch (err) {
      pushToast({ type: "error", title: "Signup failed", message: err?.message || "Try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 px-4 py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur">
        <div className="text-2xl font-extrabold text-sky-300">HealCart Sign Up</div>
        <div className="mt-2 text-sm text-white/70">Create your smart healthcare profile.</div>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="text-sm font-medium text-white/80">Name</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white/80">Email</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white/80">Password</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create account"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-white/60">
          Already have an account?{" "}
          <Link to="/login" className="text-sky-300 hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

