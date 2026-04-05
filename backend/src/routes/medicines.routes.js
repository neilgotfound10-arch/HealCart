import express from "express";

import Medicine from "../models/Medicine.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const { q, minPrice, maxPrice } = req.query || {};

  const filter = {};
  if (q && String(q).trim()) {
    filter.name = { $regex: String(q).trim(), $options: "i" };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && String(minPrice).trim() !== "") {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && String(maxPrice).trim() !== "") {
      filter.price.$lte = Number(maxPrice);
    }
  }

  const medicines = await Medicine.find(filter).sort({ price: 1 }).limit(100).lean();
  return res.json({ ok: true, medicines });
});

router.get("/:id", async (req, res) => {
  const medicine = await Medicine.findById(req.params.id).lean();
  if (!medicine) return res.status(404).json({ ok: false, error: "Medicine not found" });
  return res.json({ ok: true, medicine });
});

export default router;

