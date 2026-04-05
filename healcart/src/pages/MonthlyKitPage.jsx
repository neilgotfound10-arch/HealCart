import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { api } from "../lib/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

export default function MonthlyKitPage() {
  const nav = useNavigate();
  const { addItem } = useCart();
  const { pushToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [kit, setKit] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get("/api/kit/monthly");
        if (!active) return;
        if (res.data?.ok) setKit(res.data.kit || null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function addAll() {
    if (!kit?.items?.length) return;
    for (const it of kit.items) {
      addItem({ medicineId: it.medicineId, name: it.name, price: it.price }, it.quantity || 1);
    }
    pushToast({ type: "success", title: "Kit added", message: "All kit medicines added to cart." });
    nav("/cart");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-white">Monthly Health Kit</h2>
            <p className="mt-2 text-sm text-white/70">
              Auto-generated for next month from your ongoing treatment (or disease-based demo suggestions).
            </p>
          </div>
          <button
            type="button"
            onClick={addAll}
            disabled={loading || !(kit?.items?.length > 0)}
            className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
          >
            Add all to cart
          </button>
        </div>

        <div className="mt-6">
          {loading ? <div className="text-sm text-white/60">Generating kit...</div> : null}
          {!loading && !kit ? <div className="text-sm text-white/60">No kit generated yet.</div> : null}

          {kit?.items?.length ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {kit.items.map((it) => (
                <div key={it.medicineId} className="rounded-3xl border border-white/10 bg-neutral-950/40 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-base font-extrabold text-white">{it.name}</div>
                      <div className="mt-1 text-xs text-white/60">Quantity: {it.quantity || 1}</div>
                    </div>
                    <div className="rounded-2xl bg-white/10 px-3 py-1 text-sm font-bold text-white/90">
                      Rs {it.price}
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-white/60">Recommended for your health plan (demo).</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

