import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../lib/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

function formatCurrency(n) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(n);
  } catch {
    return `₹${n}`;
  }
}

export default function StorePage() {
  const { addItem } = useCart();
  const { pushToast } = useToast();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const filters = useMemo(
    () => ({
      q,
      minPrice: minPrice === "" ? undefined : minPrice,
      maxPrice: maxPrice === "" ? undefined : maxPrice,
    }),
    [q, minPrice, maxPrice]
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get("/api/medicines", {
          params: {
            q: filters.q || undefined,
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
          },
        });
        if (!active) return;
        if (res.data?.ok) setMedicines(res.data.medicines || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [filters]);

  function addToCart(m) {
    addItem({ medicineId: m._id, name: m.name, price: m.price }, 1);
    pushToast({ type: "success", title: "Added to cart", message: m.name });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Medicine Store</h2>
          <p className="mt-2 text-sm text-white/70">Search, filter, view details, and add medicines safely to cart.</p>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            className="w-full rounded-xl border border-white/10 bg-neutral-950/40 px-3 py-2 text-sm outline-none focus:border-sky-400 md:col-span-2"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search medicines..."
          />
          <input
            className="w-full rounded-xl border border-white/10 bg-neutral-950/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min price"
          />
          <input
            className="w-full rounded-xl border border-white/10 bg-neutral-950/40 px-3 py-2 text-sm outline-none focus:border-sky-400"
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max price"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? <div className="text-sm text-white/60">Loading...</div> : null}
        {!loading && medicines.length === 0 ? (
          <div className="text-sm text-white/60">No medicines found for your filters.</div>
        ) : null}
        {medicines.map((m) => (
          <div key={m._id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-base font-extrabold text-white">{m.name}</div>
                <div className="mt-2 text-xs text-white/60 line-clamp-2">{m.description}</div>
              </div>
              <div className="rounded-2xl bg-sky-500/20 px-3 py-2 text-sm font-bold text-sky-100">
                {formatCurrency(m.price)}
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link
                to={`/store/${m._id}`}
                className="flex-1 rounded-2xl border border-white/10 bg-neutral-950/40 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10"
              >
                Details
              </Link>
              <button
                type="button"
                onClick={() => addToCart(m)}
                className="rounded-2xl bg-sky-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-sky-400"
              >
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

