import { useEffect, useMemo, useState } from "react";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { computeHealthScore } from "../lib/healthScore.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function ScoreCard({ score }) {
  const data = {
    labels: ["Health Score", "Remaining"],
    datasets: [
      {
        data: [score, 100 - score],
        backgroundColor: ["#38bdf8", "rgba(255,255,255,0.12)"],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    cutout: "72%",
    plugins: { legend: { display: false } },
    responsive: true,
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="text-sm text-white/60">Health Score</div>
      <div className="mt-4 flex items-center justify-center">
        <div className="relative h-44 w-44">
          <Doughnut data={data} options={options} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-3xl font-extrabold text-white">{score}</div>
          </div>
        </div>
      </div>
      <div className="mt-2 text-sm text-white/70 text-center">Higher score means better balance.</div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, updateHealthData, refreshProfile } = useAuth();
  const healthData = user?.healthData || {};

  const { score, suggestions } = useMemo(() => computeHealthScore(healthData), [healthData]);

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState("");
  const [apptTitle, setApptTitle] = useState("");
  const [apptDoctor, setApptDoctor] = useState("");
  const [apptDateTime, setApptDateTime] = useState("");
  const [apptLocation, setApptLocation] = useState("");
  const [apptNotes, setApptNotes] = useState("");

  useEffect(() => {
    refreshProfile?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setInventoryError("");
      try {
        const res = await api.get("/api/inventory");
        if (!active) return;
        if (res.data?.ok) setInventory(res.data.inventory || []);
      } catch (err) {
        if (!active) return;
        setInventoryError(err?.response?.data?.error || err?.message || "Failed to load inventory.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const todayActive = useMemo(() => {
    const activeItems = inventory.filter((it) => it.statusLabel !== "Expired" && it.quantity > 0);
    return activeItems.slice(0, 8);
  }, [inventory]);

  const doneStorageKey = useMemo(() => {
    const d = new Date();
    const keyDate = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    return `healcart_doses_done_${keyDate}`;
  }, []);

  const [done, setDone] = useState(() => {
    try {
      const raw = localStorage.getItem(doneStorageKey);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(doneStorageKey, JSON.stringify(done));
  }, [doneStorageKey, done]);

  const stress = Number(healthData?.mentalHealth?.stress ?? 0);
  const sleep = Number(healthData?.mentalHealth?.sleep ?? 0);
  const mood = Number(healthData?.mentalHealth?.mood ?? 0);

  const barData = {
    labels: ["Stress", "Sleep", "Mood"],
    datasets: [
      {
        label: "0-10",
        data: [stress, sleep, mood],
        backgroundColor: ["#fb7185", "#38bdf8", "#a78bfa"],
        borderRadius: 8,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, max: 10 } },
  };

  const appointments = useMemo(() => {
    const arr = Array.isArray(healthData.appointments) ? [...healthData.appointments] : [];
    return arr.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  }, [healthData.appointments]);

  const age = Number(healthData?.age || 0);
  const weight = Number(healthData?.weightKg || 0);
  const heightCm = Number(healthData?.heightCm || 0);
  const bmi = useMemo(() => {
    if (!weight || !heightCm) return null;
    const h = heightCm / 100;
    return (weight / (h * h)).toFixed(1);
  }, [weight, heightCm]);

  const waterKey = "healcart_water_glasses";
  const [waterGlasses, setWaterGlasses] = useState(() => {
    const raw = localStorage.getItem(waterKey);
    return raw ? Number(raw) : 0;
  });
  useEffect(() => {
    localStorage.setItem(waterKey, String(waterGlasses));
  }, [waterGlasses]);

  async function saveAppointments(nextAppointments) {
    await updateHealthData({
      ...healthData,
      appointments: nextAppointments,
    });
  }

  async function addAppointment(e) {
    e.preventDefault();
    if (!apptTitle.trim() || !apptDateTime) return;
    const next = [
      ...appointments,
      {
        title: apptTitle.trim(),
        doctorName: apptDoctor.trim(),
        dateTime: apptDateTime,
        location: apptLocation.trim(),
        notes: apptNotes.trim(),
      },
    ];
    await saveAppointments(next);
    setApptTitle("");
    setApptDoctor("");
    setApptDateTime("");
    setApptLocation("");
    setApptNotes("");
  }

  async function removeAppointment(idx) {
    const next = appointments.filter((_, i) => i !== idx);
    await saveAppointments(next);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold text-white">Dashboard</h2>
          <p className="mt-2 text-sm text-white/70">
            Medicine calendar, ongoing treatment, and health analysis all in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshProfile?.()}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
        >
          Refresh Data
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-white/60">Age</div>
          <div className="mt-1 text-xl font-bold text-white">{age || "-"}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-white/60">Weight</div>
          <div className="mt-1 text-xl font-bold text-white">{weight || "-"} kg</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-white/60">Blood Group</div>
          <div className="mt-1 text-xl font-bold text-white">{healthData?.bloodGroup || "-"}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-white/60">BMI</div>
          <div className="mt-1 text-xl font-bold text-white">{bmi || "-"}</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ScoreCard score={score} />
          <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm text-white/60">AI Suggestions</div>
            <div className="mt-3 space-y-2">
              {suggestions.slice(0, 4).map((s, idx) => (
                <div key={idx} className="rounded-2xl border border-white/10 bg-neutral-900/30 p-3 text-sm text-white/75">
                  {s}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm font-semibold text-white">Hydration Tracker (extra)</div>
            <div className="mt-2 text-sm text-white/70">Track glasses of water today.</div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWaterGlasses((v) => Math.max(0, v - 1))}
                className="rounded-xl border border-white/10 px-3 py-1 text-white/90"
              >
                -
              </button>
              <div className="text-lg font-bold text-sky-200">{waterGlasses}</div>
              <button
                type="button"
                onClick={() => setWaterGlasses((v) => Math.min(20, v + 1))}
                className="rounded-xl border border-white/10 px-3 py-1 text-white/90"
              >
                +
              </button>
            </div>
            <div className="mt-2 text-xs text-white/60">{waterGlasses >= 8 ? "Great hydration today." : "Goal: 8 glasses/day."}</div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm font-semibold text-white">Health Metrics</div>
            <div className="mt-4 h-72">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <div className="text-sm font-semibold text-white">Medicine Calendar</div>
              <div className="mt-2 text-sm text-white/70">Today&apos;s active schedule (demo completion tracking).</div>

              <div className="mt-4 space-y-3">
                {loading ? <div className="text-sm text-white/60">Loading...</div> : null}
                {inventoryError ? <div className="text-sm text-red-200">{inventoryError}</div> : null}
                {todayActive.length === 0 && !loading ? (
                  <div className="text-sm text-white/60">No active medicines in your inventory yet.</div>
                ) : null}
                {todayActive.map((it) => {
                  const isDone = done.includes(it._id);
                  return (
                    <label
                      key={it._id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-neutral-900/30 p-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">{it.name}</div>
                        <div className="text-xs text-white/60">Days left: {it.daysLeft ?? "-"}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setDone((prev) => {
                            if (checked) return Array.from(new Set([...prev, it._id]));
                            return prev.filter((x) => x !== it._id);
                          });
                        }}
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <div className="text-sm font-semibold text-white">Ongoing Treatment</div>
              <div className="mt-2 text-sm text-white/70">Your stored treatment plan.</div>

              <div className="mt-4 space-y-3">
                {(healthData.ongoingTreatment || []).length === 0 ? (
                  <div className="text-sm text-white/60">
                    No ongoing treatment saved yet. Add it in the profile for stronger kit generation (demo falls back to diseases).
                  </div>
                ) : null}
                {(healthData.ongoingTreatment || []).map((t, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-neutral-900/30 p-3 text-sm text-white/75"
                  >
                    <div className="font-semibold text-white">{t.medicineId?.toString?.() || "Medicine"}</div>
                    <div className="mt-1 text-xs text-white/60">
                      Dosage: {t.dosage || "N/A"} | Duration: {t.durationMonths ?? "N/A"} months
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm font-semibold text-white">Doctor Appointments</div>
            <div className="mt-2 text-sm text-white/70">Add appointment reminders and track upcoming visits.</div>

            <form className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={addAppointment}>
              <input
                className="rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                placeholder="Appointment title"
                value={apptTitle}
                onChange={(e) => setApptTitle(e.target.value)}
                required
              />
              <input
                className="rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                placeholder="Doctor name"
                value={apptDoctor}
                onChange={(e) => setApptDoctor(e.target.value)}
              />
              <input
                className="rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                type="datetime-local"
                value={apptDateTime}
                onChange={(e) => setApptDateTime(e.target.value)}
                required
              />
              <input
                className="rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                placeholder="Location"
                value={apptLocation}
                onChange={(e) => setApptLocation(e.target.value)}
              />
              <input
                className="md:col-span-2 rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                placeholder="Notes"
                value={apptNotes}
                onChange={(e) => setApptNotes(e.target.value)}
              />
              <button
                type="submit"
                className="md:col-span-2 rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-sky-400"
              >
                Add Appointment
              </button>
            </form>

            <div className="mt-4 space-y-3">
              {appointments.length === 0 ? (
                <div className="text-sm text-white/60">No appointments yet.</div>
              ) : null}
              {appointments.map((a, idx) => {
                const date = new Date(a.dateTime);
                const isPast = date.getTime() < Date.now();
                const within24h = date.getTime() - Date.now() <= 24 * 60 * 60 * 1000 && !isPast;
                return (
                  <div key={`${a.title}_${a.dateTime}_${idx}`} className="rounded-2xl border border-white/10 bg-neutral-900/30 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-white">{a.title}</div>
                        <div className="mt-1 text-xs text-white/60">
                          {date.toLocaleString()} {a.doctorName ? `| Dr. ${a.doctorName}` : ""}
                        </div>
                        {a.location ? <div className="mt-1 text-xs text-white/60">Location: {a.location}</div> : null}
                        {a.notes ? <div className="mt-1 text-xs text-white/60">Notes: {a.notes}</div> : null}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {isPast ? (
                          <span className="rounded-full bg-red-500/15 px-2 py-1 text-xs text-red-100">Missed/Past</span>
                        ) : within24h ? (
                          <span className="rounded-full bg-yellow-500/15 px-2 py-1 text-xs text-yellow-100">Within 24h</span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs text-emerald-100">Upcoming</span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeAppointment(idx)}
                          className="rounded-lg border border-red-400/20 bg-red-500/10 px-2 py-1 text-xs text-red-100"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

