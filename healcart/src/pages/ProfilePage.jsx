import { useEffect, useMemo, useState } from "react";

import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

export default function ProfilePage() {
  const { user, updateHealthData, refreshProfile } = useAuth();
  const { pushToast } = useToast();

  const health = user?.healthData || {};

  const [age, setAge] = useState(health.age ?? "");
  const [weightKg, setWeightKg] = useState(health.weightKg ?? "");
  const [heightCm, setHeightCm] = useState(health.heightCm ?? "");
  const [bloodGroup, setBloodGroup] = useState(health.bloodGroup ?? "");
  const [diseases, setDiseases] = useState((health.diseases || []).join(", "));
  const [stress, setStress] = useState(health.mentalHealth?.stress ?? 3);
  const [sleep, setSleep] = useState(health.mentalHealth?.sleep ?? 3);
  const [mood, setMood] = useState(health.mentalHealth?.mood ?? 3);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAge(health.age ?? "");
    setWeightKg(health.weightKg ?? "");
    setHeightCm(health.heightCm ?? "");
    setBloodGroup(health.bloodGroup ?? "");
    setDiseases((health.diseases || []).join(", "));
    setStress(health.mentalHealth?.stress ?? 3);
    setSleep(health.mentalHealth?.sleep ?? 3);
    setMood(health.mentalHealth?.mood ?? 3);
  }, [health]);

  useEffect(() => {
    // Refresh in case healthData changed elsewhere.
    refreshProfile?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canSubmit = useMemo(() => {
    return true;
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const diseasesArr = diseases
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      await updateHealthData({
        age: age === "" ? undefined : Number(age),
        weightKg: weightKg === "" ? undefined : Number(weightKg),
        heightCm: heightCm === "" ? undefined : Number(heightCm),
        bloodGroup: bloodGroup || undefined,
        diseases: diseasesArr,
        mentalHealth: {
          stress: Number(stress),
          sleep: Number(sleep),
          mood: Number(mood),
        },
        ongoingTreatment: health.ongoingTreatment || [],
      });
      pushToast({ type: "success", title: "Profile updated", message: "Health data saved successfully." });
    } catch (err) {
      pushToast({ type: "error", title: "Update failed", message: err?.message || "Try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-white">User Profile</h2>
        <p className="mt-2 text-sm text-white/70">
          This data powers your health score, recommendations, and the monthly kit generation.
        </p>

        <form className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <div>
            <label className="text-sm font-medium text-white/80">Age</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              type="number"
              min={0}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white/80">Weight (kg)</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              type="number"
              min={0}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white/80">Height (cm)</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              type="number"
              min={0}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white/80">Blood Group</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              placeholder="A+, O-, etc."
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-white/80">Diseases (comma-separated)</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={diseases}
              onChange={(e) => setDiseases(e.target.value)}
              placeholder="e.g., fever, allergy, acidity"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-white/80">Stress (0-10)</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={stress}
              onChange={(e) => setStress(e.target.value)}
              type="number"
              min={0}
              max={10}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white/80">Sleep (0-10)</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={sleep}
              onChange={(e) => setSleep(e.target.value)}
              type="number"
              min={0}
              max={10}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-white/80">Mood (0-10)</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              type="number"
              min={0}
              max={10}
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting || !canSubmit}
              className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Save Health Data"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

