import express from "express";

import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  if (!user) return res.status(404).json({ ok: false, error: "User not found" });

  return res.json({
    ok: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      healthData: user.healthData || {},
      prescriptions: user.prescriptions || [],
    },
  });
});

router.put("/", requireAuth, async (req, res) => {
  const update = req.body?.healthData;
  if (!update || typeof update !== "object") {
    return res.status(400).json({ ok: false, error: "healthData object is required" });
  }

  const existing = await User.findById(req.user.id);
  if (!existing) return res.status(404).json({ ok: false, error: "User not found" });

  const prev = existing.healthData || {};
  const merged = {
    ...prev,
    ...update,
    mentalHealth: {
      ...(prev.mentalHealth || {}),
      ...(update.mentalHealth || {}),
    },
  };

  existing.healthData = merged;
  await existing.save();

  const user = await User.findById(req.user.id).lean();

  return res.json({
    ok: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      healthData: user.healthData || {},
    },
  });
});

export default router;

