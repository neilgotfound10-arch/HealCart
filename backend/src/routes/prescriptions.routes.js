import express from "express";
import multer from "multer";

import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/verify", requireAuth, upload.single("prescription"), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ ok: false, error: "prescription file is required" });

  // Demo verification: always verify, and suggest based on user diseases (if any).
  const user = await User.findById(req.user.id).lean();
  const diseases = user?.healthData?.diseases || [];

  // Simple heuristic suggestions (demo).
  const suggestions = [];
  if (diseases.some((d) => /cold|fever|flu/i.test(d))) suggestions.push("Paracetamol 500mg");
  if (diseases.some((d) => /allergy|runny|sneeze/i.test(d))) suggestions.push("Cetirizine 10mg");
  if (diseases.some((d) => /acidity|g[a-z]*r/i.test(d))) suggestions.push("Omeprazole 20mg");
  if (suggestions.length === 0) suggestions.push("Vitamin C 1000mg");

  // Store metadata in user profile.
  await User.findByIdAndUpdate(req.user.id, {
    $push: {
      prescriptions: {
        fileName: file.originalname,
        originalFileName: file.originalname,
        verifiedAt: new Date(),
        doctorName: "Verified Clinician (Demo)",
        notes: "Prescription verified (demo).",
      },
    },
  });

  return res.json({
    ok: true,
    verification: { verified: true, message: "Prescription verified successfully (demo)." },
    recommendedMedicineNames: Array.from(new Set(suggestions)),
  });
});

export default router;

