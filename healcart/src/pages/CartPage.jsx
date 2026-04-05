import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function CartPage() {
  const nav = useNavigate();
  const { cart, totalPrice, removeItem, updateQuantity } = useCart();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-white">Your Cart</h2>
            <p className="mt-2 text-sm text-white/70">Add/remove items and proceed to a safe dummy checkout.</p>
          </div>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => nav("/checkout")}
            className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
          >
            Checkout
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="mt-8 text-sm text-white/60">Your cart is empty. Visit the store to add medicines.</div>
        ) : (
          <div className="mt-6 space-y-3">
            {cart.map((it) => (
              <div key={it.medicineId} className="rounded-3xl border border-white/10 bg-neutral-950/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-base font-extrabold text-white">{it.name}</div>
                    <div className="mt-1 text-xs text-white/60">Price: Rs {it.price}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
                      onClick={() => updateQuantity(it.medicineId, (it.quantity || 1) - 1)}
                    >
                      -
                    </button>
                    <div className="min-w-[2.5rem] text-center text-sm font-semibold text-white">
                      {it.quantity}
                    </div>
                    <button
                      type="button"
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
                      onClick={() => updateQuantity(it.medicineId, (it.quantity || 1) + 1)}
                    >
                      +
                    </button>

                    <button
                      type="button"
                      className="ml-2 rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-100 hover:bg-red-500/20"
                      onClick={() => removeItem(it.medicineId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="mt-6 rounded-3xl border border-white/10 bg-neutral-950/40 p-5 flex items-center justify-between">
              <div className="text-sm text-white/70">Total</div>
              <div className="text-2xl font-extrabold text-sky-200">Rs {totalPrice}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

