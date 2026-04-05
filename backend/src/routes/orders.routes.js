import express from "express";

import { requireAuth } from "../middleware/auth.js";
import Order from "../models/Order.js";
import Medicine from "../models/Medicine.js";
import MedicineInventory from "../models/InventoryItem.js";
import User from "../models/User.js";
import { getDaysLeft } from "../utils/expiry.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const orders = await Order.find({ userId: req.user.id })
    .sort({ date: -1 })
    .limit(50)
    .lean();
  return res.json({ ok: true, orders });
});

router.post("/checkout", requireAuth, async (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ ok: false, error: "items array is required" });
  }

  const resolved = await Promise.all(
    items.map(async (it) => {
      const med = await Medicine.findById(it.medicineId).lean();
      if (!med) throw new Error("Medicine not found");
      const quantity = Number(it.quantity || 1);
      if (!Number.isFinite(quantity) || quantity <= 0) throw new Error("Invalid quantity");
      return { medicine: med, quantity };
    })
  );

  const orderItems = resolved.map(({ medicine, quantity }) => ({
    medicineId: medicine._id,
    name: medicine.name,
    price: medicine.price,
    quantity,
  }));

  const totalPrice = orderItems.reduce((sum, it) => sum + it.price * it.quantity, 0);

  const order = await Order.create({
    userId: req.user.id,
    items: orderItems,
    totalPrice,
    status: "confirmed",
    date: new Date(),
  });

  // Add to inventory as separate purchase lots.
  const now = new Date();
  const createdInventoryIds = [];
  for (const oi of orderItems) {
    const med = await Medicine.findById(oi.medicineId).lean();
    const expiry = new Date(now);
    const durationMonths = med?.expiryDuration ?? 6;
    expiry.setMonth(expiry.getMonth() + durationMonths);

    const inv = await MedicineInventory.create({
      userId: req.user.id,
      medicineId: oi.medicineId,
      name: oi.name,
      purchaseDate: now,
      expiryDate: expiry,
      quantity: oi.quantity,
      status: "active",
    });

    createdInventoryIds.push(inv._id);
  }

  // Correct status for created items.
  await Promise.all(
    createdInventoryIds.map(async (id) => {
      const inv = await MedicineInventory.findById(id);
      const daysLeft = getDaysLeft(inv.expiryDate);
      inv.status = daysLeft !== null && daysLeft < 0 ? "expired" : "active";
      return inv.save();
    })
  );

  // Keep User.medicineInventory in sync (assignment requirement).
  await User.findByIdAndUpdate(req.user.id, {
    $push: { medicineInventory: { $each: createdInventoryIds } },
  });

  return res.json({ ok: true, order });
});

export default router;

