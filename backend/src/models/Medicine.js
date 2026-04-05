import mongoose from "mongoose";

const MedicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    uses: [{ type: String }],
    sideEffects: [{ type: String }],
    precautions: [{ type: String }],
    expiryDuration: { type: Number, default: 6 }, // months
    pros: [{ type: String }],
    cons: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Medicine", MedicineSchema);

