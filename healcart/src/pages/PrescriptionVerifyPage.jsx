import { useState } from "react";
import { api } from "../lib/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";

export default function PrescriptionVerifyPage() {
  const { addItem } = useCart();
  const { pushToast } = useToast();

  const [file, setFile] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [recommendedNames, setRecommendedNames] = useState([]);
  const [recommendedMedicines, setRecommendedMedicines] = useState([]);

  async function fetchMedicineByName(name) {
    const res = await api.get("/api/medicines", { params: { q: name } });
    const meds = res.data?.medicines || [];
    const exact = meds.find((m) => m.name.toLowerCase() === name.toLowerCase());
    return exact || meds[0] || null;
  }

  async function onVerify(e) {
    e.preventDefault();
    if (!file) {
      pushToast({ type: "error", title: "No file", message: "Upload a prescription file first." });
      return;
    }

    setVerifying(true);
    setRecommendedNames([]);
    setRecommendedMedicines([]);
    try {
      const form = new FormData();
      form.append("prescription", file);

      const res = await api.post("/api/prescriptions/verify", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (!res.data?.ok) throw new Error(res.data?.error || "Verification failed");

      const names = res.data.recommendedMedicineNames || [];
      setRecommendedNames(names);

      const meds = [];
      for (const nm of names.slice(0, 4)) {
        const m = await fetchMedicineByName(nm);
        if (m) meds.push(m);
      }
      setRecommendedMedicines(meds);

      pushToast({
        type: "success",
        title: "Verified",
        message: res.data?.verification?.message || "Prescription verified.",
      });
    } catch (err) {
      pushToast({ type: "error", title: "Verification failed", message: err?.message || "Try again." });
    } finally {
      setVerifying(false);
    }
  }

  function addToCart(m) {
    addItem({ medicineId: m._id, name: m.name, price: m.price }, 1);
    pushToast({ type: "success", title: "Added to cart", message: m.name });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-white">Prescription Verification</h2>
        <p className="mt-2 text-sm text-white/70">
          Upload your prescription and get verified results (demo). Recommended medicines will be suggested for your cart.
        </p>

        <form className="mt-6 space-y-4" onSubmit={onVerify}>
          <div className="rounded-3xl border border-white/10 bg-neutral-950/40 p-4">
            <label className="text-sm font-semibold text-white">Upload prescription</label>
            <input
              className="mt-2 w-full text-sm text-white/70 file:mr-4 file:rounded-full file:border-0 file:bg-sky-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-neutral-950"
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={verifying}
            className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-neutral-950 hover:bg-sky-400 disabled:opacity-60"
          >
            {verifying ? "Verifying..." : "Verify Prescription"}
          </button>
        </form>

        {recommendedMedicines.length > 0 ? (
          <div className="mt-8">
            <div className="text-sm font-semibold text-white">Recommended Medicines</div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {recommendedMedicines.map((m) => (
                <div key={m._id} className="rounded-3xl border border-white/10 bg-neutral-950/40 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-base font-extrabold text-white">{m.name}</div>
                      <div className="mt-2 text-xs text-white/60 line-clamp-2">{m.description}</div>
                    </div>
                    <div className="rounded-2xl bg-white/10 px-3 py-1 text-sm font-bold text-white/90">
                      Rs {m.price}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(m)}
                    className="mt-4 w-full rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-sky-400"
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {recommendedNames.length > 0 && recommendedMedicines.length === 0 ? (
          <div className="mt-8 text-sm text-white/60">
            Could not resolve some recommended medicines in the demo store. Try again.
          </div>
        ) : null}
      </div>
    </div>
  );
}

