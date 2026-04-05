import express from "express";
import mongoose from "mongoose";

import { requireAuth } from "../middleware/auth.js";
import MedicineInventory from "../models/InventoryItem.js";
import Medicine from "../models/Medicine.js";
import { buildExpiryInsights, buildExpiryReminders, getDaysLeft } from "../utils/expiry.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const items = await MedicineInventory.find({ userId: req.user.id })
    .sort({ expiryDate: 1 })
    .lean();

  // Compute daysLeft client-friendly.
  const itemsWithDays = items.map((it) => {
    const daysLeft = getDaysLeft(it.expiryDate);
    return {
      ...it,
      daysLeft,
      statusLabel:
        daysLeft === null
          ? "Unknown"
          : daysLeft < 0
          ? "Expired"
          : daysLeft <= 7
          ? "Expiring soon"
          : daysLeft <= 15
          ? "Near expiry"
          : "Safe",
      reorderRecommended: daysLeft !== null && daysLeft >= 0 && daysLeft <= 15 && it.quantity > 0,
    };
  });

  const insights = buildExpiryInsights(items, 7);
  const reminders = buildExpiryReminders(items, 7);

  return res.json({
    ok: true,
    inventory: itemsWithDays,
    insights,
    reminders,
  });
});

router.post("/add", requireAuth, async (req, res) => {
  const { medicineId, name, purchaseDate, expiryDate, quantity } = req.body || {};

  if (!medicineId && !name) {
    return res.status(400).json({ ok: false, error: "medicineId or name is required" });
  }
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return res.status(400).json({ ok: false, error: "quantity must be > 0" });
  }

  let resolvedMedicine = null;
  let resolvedName = name ? String(name).trim() : null;
  if (medicineId) {
    resolvedMedicine = await Medicine.findById(medicineId).lean();
    if (!resolvedMedicine) return res.status(404).json({ ok: false, error: "Medicine not found" });
    resolvedName = resolvedName || resolvedMedicine.name;
  } else if (resolvedName) {
    resolvedMedicine = await Medicine.findOne({ name: resolvedName }).lean();
    if (!resolvedMedicine) {
      return res.status(404).json({
        ok: false,
        error: "Medicine not found by name. Provide a valid medicineId.",
      });
    }
  }
  if (!resolvedName && resolvedMedicine) resolvedName = resolvedMedicine.name;
  if (!resolvedMedicine) return res.status(400).json({ ok: false, error: "Medicine resolution failed" });

  const purchase = purchaseDate ? new Date(purchaseDate) : new Date();
  if (Number.isNaN(purchase.getTime())) {
    return res.status(400).json({ ok: false, error: "Invalid purchaseDate" });
  }

  let resolvedExpiry = expiryDate ? new Date(expiryDate) : null;
  if (resolvedExpiry && Number.isNaN(resolvedExpiry.getTime())) {
    return res.status(400).json({ ok: false, error: "Invalid expiryDate" });
  }

  if (!resolvedExpiry) {
    // Auto-expiry from medicine expiryDuration months.
    const durationMonths = resolvedMedicine?.expiryDuration ?? 6;
    resolvedExpiry = new Date(purchase);
    resolvedExpiry.setMonth(resolvedExpiry.getMonth() + durationMonths);
  }

  const daysLeft = getDaysLeft(resolvedExpiry);
  const status = daysLeft !== null && daysLeft < 0 ? "expired" : "active";

  const resolvedMedicineId =
    resolvedMedicine?._id ||
    (medicineId && mongoose.Types.ObjectId.isValid(medicineId) ? medicineId : undefined);

  const item = await MedicineInventory.create({
    userId: req.user.id,
    medicineId: resolvedMedicineId,
    name: resolvedName,
    purchaseDate: purchase,
    expiryDate: resolvedExpiry,
    quantity: qty,
    status,
  });

  return res.status(201).json({ ok: true, item });
});

router.put("/update", requireAuth, async (req, res) => {
  const { id, expiryDate, quantity, purchaseDate } = req.body || {};
  if (!id) return res.status(400).json({ ok: false, error: "id is required" });

  const item = await MedicineInventory.findOne({ _id: id, userId: req.user.id });
  if (!item) return res.status(404).json({ ok: false, error: "Inventory item not found" });

  if (purchaseDate !== undefined) {
    const p = new Date(purchaseDate);
    if (Number.isNaN(p.getTime())) return res.status(400).json({ ok: false, error: "Invalid purchaseDate" });
    item.purchaseDate = p;
  }

  if (expiryDate !== undefined) {
    const e = new Date(expiryDate);
    if (Number.isNaN(e.getTime())) return res.status(400).json({ ok: false, error: "Invalid expiryDate" });
    item.expiryDate = e;
  }

  if (quantity !== undefined) {
    const q = Number(quantity);
    if (!Number.isFinite(q) || q < 0) return res.status(400).json({ ok: false, error: "quantity must be >= 0" });
    item.quantity = q;
  }

  const daysLeft = getDaysLeft(item.expiryDate);
  item.status = daysLeft !== null && daysLeft < 0 ? "expired" : "active";
  await item.save();

  return res.json({ ok: true, item });
});

router.delete("/remove", requireAuth, async (req, res) => {
  const id = req.body?.id || req.query?.id;
  if (!id) return res.status(400).json({ ok: false, error: "id is required" });

  const result = await MedicineInventory.deleteOne({ _id: id, userId: req.user.id });
  if (result.deletedCount === 0) return res.status(404).json({ ok: false, error: "Item not found" });

  return res.json({ ok: true });
});

export default router;

