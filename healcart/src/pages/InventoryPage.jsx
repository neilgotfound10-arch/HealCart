import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { api } from "../lib/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

function daysLeftTone(daysLeft) {
  if (daysLeft === null || daysLeft === undefined) return "bg-white/10 text-white/70";
  if (daysLeft < 0) return "bg-red-600/25 text-red-100 border border-red-400/20";
  if (daysLeft <= 7) return "bg-red-600/25 text-red-100 border border-red-400/20";
  if (daysLeft <= 15) return "bg-yellow-500/20 text-yellow-100 border border-yellow-400/20";
  return "bg-emerald-600/20 text-emerald-100 border border-emerald-400/20";
}

function formatDate(d) {
  try {
    return new Date(d).toLocaleDateString();
  } catch {
    return String(d || "");
  }
}

export default function InventoryPage() {
  const nav = useNavigate();
  const { addItem } = useCart();
  const { pushToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [insights, setInsights] = useState({ total: 0, expiringSoon: 0, expired: 0 });
  const [reminders, setReminders] = useState({ aboutToExpire: [], expired: [] });

  const [medicines, setMedicines] = useState([]);
  const [addMedicineId, setAddMedicineId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [purchaseDate, setPurchaseDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/inventory");
      if (!res.data?.ok) return;
      setInventory(res.data.inventory || []);
      setInsights(res.data.insights || { total: 0, expiringSoon: 0, expired: 0 });
      setReminders(res.data.reminders || { aboutToExpire: [], expired: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      await fetchInventory();
      // Notifications (toasts) from the backend reminder logic.
      if (!active) return;
      // We purposely show toasts on load for demo.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!reminders?.aboutToExpire?.length && !reminders?.expired?.length) return;

    for (const it of reminders.aboutToExpire) {
      pushToast({
        type: "info",
        title: "Expiry Alert",
        message: `⚠ This medicine will expire in ${it.daysLeft} days`,
      });
    }
    for (const it of reminders.expired) {
      pushToast({
        type: "error",
        title: "Expired Medicine",
        message: `❌ Expired – Do not use (${Math.abs(it.daysLeft)} days ago)`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminders?.aboutToExpire?.length, reminders?.expired?.length]);

  useEffect(() => {
    // Fetch medicines for the “Add to Inventory” form.
    async function loadMeds() {
      try {
        const res = await api.get("/api/medicines");
        if (res.data?.ok) setMedicines(res.data.medicines || []);
      } catch {
        // ignore
      }
    }
    loadMeds();
  }, []);

  const sortedInventory = useMemo(() => {
    return [...inventory].sort((a, b) => {
      const da = a.daysLeft ?? 999999;
      const db = b.daysLeft ?? 999999;
      return da - db;
    });
  }, [inventory]);

  async function onAdd(e) {
    e.preventDefault();
    if (!addMedicineId) return;

    setSubmitting(true);
    try {
      await api.post("/api/inventory/add", {
        medicineId: addMedicineId,
        quantity,
        purchaseDate: purchaseDate || undefined,
        expiryDate: expiryDate || undefined,
      });
      pushToast({ type: "success", title: "Added", message: "Medicine added to your inventory." });
      setAddMedicineId("");
      setQuantity(1);
      setPurchaseDate("");
      setExpiryDate("");
      await fetchInventory();
    } catch (err) {
      pushToast({ type: "error", title: "Add failed", message: err?.response?.data?.error || err?.message || "Try again." });
    } finally {
      setSubmitting(false);
    }
  }

  async function reorderNow(invItem) {
    try {
      const res = await api.get(`/api/medicines/${invItem.medicineId}`);
      const med = res.data?.medicine;
      if (!med) throw new Error("Medicine not found");
      addItem(
        {
          medicineId: med._id,
          name: med.name,
          price: med.price,
        },
        1
      );
      pushToast({ type: "success", title: "Added to cart", message: `Reorder: ${med.name}` });
      nav("/cart");
    } catch (err) {
      pushToast({ type: "error", title: "Reorder failed", message: err?.message || "Try again." });
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Medicine Expiry Tracker</h2>
          <p className="mt-2 text-sm text-white/70">
            Your smart medicine box: inventory, days-left indicators, and expiry reminders.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4 md:mt-0">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-3 text-center">
            <div className="text-xs text-white/60">Total Medicines</div>
            <div className="mt-1 text-lg font-extrabold text-white">{insights.total}</div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-3 text-center">
            <div className="text-xs text-white/60">Expiring Soon</div>
            <div className="mt-1 text-lg font-extrabold text-yellow-200">{insights.expiringSoon}</div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-3 text-center">
            <div className="text-xs text-white/60">Expired</div>
            <div className="mt-1 text-lg font-extrabold text-red-200">{insights.expired}</div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-white">Inventory Items</div>
                <div className="mt-1 text-sm text-white/60">
                  Green safe, Yellow near expiry, Red expiring soon.
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3">
              {loading ? <div className="text-sm text-white/60">Loading inventory...</div> : null}
              {!loading && sortedInventory.length === 0 ? (
                <div className="text-sm text-white/60">No inventory items yet. Add a medicine to start.</div>
              ) : null}

              {sortedInventory.map((it) => {
                const days = it.daysLeft;
                return (
                  <div key={it._id} className="rounded-3xl border border-white/10 bg-neutral-950/40 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="text-base font-extrabold text-white">{it.name}</div>
                        <div className="mt-1 text-xs text-white/60">
                          Purchased: {formatDate(it.purchaseDate)} | Expires: {formatDate(it.expiryDate)}
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <span
                            className={[
                              "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border",
                              daysLeftTone(days),
                            ].join(" ")}
                          >
                            Days left: {days ?? "-"}
                          </span>
                          {days !== null && days < 0 ? (
                            <span className="inline-flex rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-100 border border-red-400/20">
                              ❌ Expired – Do not use
                            </span>
                          ) : days !== null && days <= 7 ? (
                            <span className="inline-flex rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-100 border border-red-400/20">
                              ⚠ Expiring soon
                            </span>
                          ) : days !== null && days <= 15 ? (
                            <span className="inline-flex rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-100 border border-yellow-400/20">
                              Near expiry
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-100 border border-emerald-400/20">
                              Safe
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:items-end">
                        <div className="text-xs text-white/60">
                          Quantity left: <span className="text-white font-semibold">{it.quantity}</span>
                        </div>
                        {it.reorderRecommended ? (
                          <button
                            type="button"
                            onClick={() => reorderNow(it)}
                            className="rounded-2xl bg-sky-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-sky-400"
                          >
                            Reorder Now
                          </button>
                        ) : (
                          <div className="text-xs text-white/50">Reorder suggested soon</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm font-semibold text-white">Add Medicine to Inventory</div>
            <div className="mt-1 text-sm text-white/60">
              Expiry is auto-calculated using `expiryDuration` if you leave expiry date blank.
            </div>

            <form className="mt-5 space-y-3" onSubmit={onAdd}>
              <div>
                <label className="text-sm text-white/70">Medicine</label>
                <select
                  className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                  value={addMedicineId}
                  onChange={(e) => setAddMedicineId(e.target.value)}
                  required
                >
                  <option value="">Select...</option>
                  {medicines.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-white/70">Quantity</label>
                <input
                  className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-sm text-white/70">Purchase Date (optional)</label>
                <input
                  className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm text-white/70">Expiry Date (optional)</label>
                <input
                  className="mt-1 w-full rounded-xl border border-white/10 bg-neutral-900/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
              >
                {submitting ? "Adding..." : "Add to Inventory"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

