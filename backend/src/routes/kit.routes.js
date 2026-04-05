import express from "express";

import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";
import Medicine from "../models/Medicine.js";

const router = express.Router();

function suggestByDiseases(diseases) {
  const d = (diseases || []).join(" ").toLowerCase();
  const suggestions = new Set();
  if (/cold|fever|flu/.test(d)) suggestions.add("Paracetamol 500mg");
  if (/allergy|sneeze|runny/.test(d)) suggestions.add("Cetirizine 10mg");
  if (/acidity|g[a-z]*r|heartburn/.test(d)) suggestions.add("Omeprazole 20mg");
  if (suggestions.size === 0) suggestions.add("Vitamin C 1000mg");
  return Array.from(suggestions);
}

router.get("/monthly", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  if (!user) return res.status(404).json({ ok: false, error: "User not found" });

  const ongoing = user?.healthData?.ongoingTreatment || [];
  let kitMedicines = [];

  if (ongoing.length > 0) {
    // Demo logic: include all ongoingTreatment medicines in next month's kit.
    const ids = ongoing
      .map((t) => t.medicineId)
      .filter(Boolean);
    kitMedicines = await Medicine.find({ _id: { $in: ids } }).lean();
  } else {
    // Fallback: disease-based suggestions.
    const names = suggestByDiseases(user?.healthData?.diseases || []);
    kitMedicines = await Medicine.find({ name: { $in: names } }).lean();
  }

  const kitItems = kitMedicines.map((m) => ({
    medicineId: m._id,
    name: m.name,
    price: m.price,
    quantity: 1,
  }));

  return res.json({
    ok: true,
    kit: {
      monthLabel: "Next Month",
      items: kitItems,
    },
  });
});

export default router;

