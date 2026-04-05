import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { api } from "../lib/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

export default function CheckoutPage() {
  const nav = useNavigate();
  const { cart, totalPrice, clearCart } = useCart();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(false);

  const payloadItems = useMemo(() => {
    return cart.map((it) => ({
      medicineId: it.medicineId,
      quantity: it.quantity || 1,
    }));
  }, [cart]);

  async function onCheckout() {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const res = await api.post("/api/orders/checkout", { items: payloadItems });
      if (!res.data?.ok) throw new Error(res.data?.error || "Checkout failed");
      clearCart();
      pushToast({ type: "success", title: "Order confirmed", message: "Dummy checkout successful." });
      nav("/orders");
    } catch (err) {
      pushToast({ type: "error", title: "Checkout failed", message: err?.response?.data?.error || err?.message || "Try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-white">Checkout</h2>
        <p className="mt-2 text-sm text-white/70">Dummy checkout: creates an order and adds items to your inventory for expiry tracking.</p>

        <div className="mt-6 rounded-3xl border border-white/10 bg-neutral-950/40 p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm text-white/70">Total payable</div>
            <div className="text-2xl font-extrabold text-sky-200">Rs {totalPrice}</div>
          </div>
          <div className="mt-3 text-xs text-white/60">
            After checkout, medicines are stored in your medicine box with auto-calculated expiry.
          </div>
        </div>

        <button
          type="button"
          disabled={loading || cart.length === 0}
          onClick={onCheckout}
          className="mt-5 w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
        >
          {loading ? "Processing..." : "Confirm Order"}
        </button>
      </div>
    </div>
  );
}

