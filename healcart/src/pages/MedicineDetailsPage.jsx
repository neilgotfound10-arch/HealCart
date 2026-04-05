import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { api } from "../lib/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

function Pills({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {items.map((it, idx) => (
        <span
          key={`${it}_${idx}`}
          className="rounded-full border border-white/10 bg-neutral-950/40 px-3 py-1 text-xs text-white/70"
        >
          {it}
        </span>
      ))}
    </div>
  );
}

export default function MedicineDetailsPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { pushToast } = useToast();

  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/api/medicines/${id}`);
        if (!active) return;
        if (res.data?.ok) setMedicine(res.data.medicine);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  function addToCart() {
    if (!medicine) return;
    addItem({ medicineId: medicine._id, name: medicine.name, price: medicine.price }, 1);
    pushToast({ type: "success", title: "Added to cart", message: medicine.name });
  }

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-10 text-sm text-white/60">Loading...</div>;
  if (!medicine) return <div className="mx-auto max-w-4xl px-4 py-10 text-sm text-white/60">Medicine not found.</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-2xl font-extrabold text-white">{medicine.name}</div>
            <div className="mt-2 text-sm text-white/70">{medicine.description}</div>
            <div className="mt-3 text-xs text-white/60">
              Expiry duration (auto): <span className="text-white font-semibold">{medicine.expiryDuration}</span> months
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-neutral-950/40 p-5">
            <div className="text-xs text-white/60">Price</div>
            <div className="mt-1 text-2xl font-extrabold text-sky-200">Rs {medicine.price}</div>
            <button
              type="button"
              onClick={addToCart}
              className="mt-5 w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400"
            >
              Add to Cart
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <div className="text-sm font-semibold text-white">Uses</div>
            <Pills items={medicine.uses} />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">Side Effects</div>
            <Pills items={medicine.sideEffects} />
          </div>
          <div className="md:col-span-2">
            <div className="text-sm font-semibold text-white">Precautions</div>
            <Pills items={medicine.precautions} />
          </div>

          <div>
            <div className="text-sm font-semibold text-white">Pros</div>
            <Pills items={medicine.pros} />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">Cons</div>
            <Pills items={medicine.cons} />
          </div>
        </div>
      </div>
    </div>
  );
}

