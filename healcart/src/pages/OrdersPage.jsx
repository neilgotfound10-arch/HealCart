import { useEffect, useState } from "react";

import { api } from "../lib/api.js";

function formatDate(d) {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return String(d || "");
  }
}

export default function OrdersPage() {
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get("/api/orders");
        if (!active) return;
        if (res.data?.ok) setOrders(res.data.orders || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-white">Order History</h2>
        <p className="mt-2 text-sm text-white/70">View all confirmed orders (dummy checkout).</p>

        {loading ? <div className="mt-6 text-sm text-white/60">Loading orders...</div> : null}

        {!loading && orders.length === 0 ? (
          <div className="mt-6 text-sm text-white/60">No orders yet. Checkout from your cart.</div>
        ) : null}

        <div className="mt-6 space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="rounded-3xl border border-white/10 bg-neutral-950/40 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-white/60">Order ID: {o._id}</div>
                  <div className="mt-1 text-xs text-white/60">Date: {formatDate(o.date || o.createdAt)}</div>
                  <div className="mt-2 text-sm text-white/80">
                    Status:{" "}
                    <span className="font-semibold text-sky-200">
                      {o.status}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl bg-sky-500/20 px-3 py-2 text-sm font-bold text-sky-100">
                  Total: Rs {o.totalPrice}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {o.items.map((it, idx) => (
                  <div key={`${it.medicineId || it.name}_${idx}`} className="flex items-center justify-between text-sm text-white/75">
                    <div className="font-semibold text-white/85">{it.name}</div>
                    <div>
                      Qty: {it.quantity} | Rs {it.price} each
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

