import mongoose from "mongoose";

const MedicineInventorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    medicineId: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true, index: true },

    name: { type: String, required: true, trim: true },
    purchaseDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    quantity: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["active", "expired"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("MedicineInventory", MedicineInventorySchema);

