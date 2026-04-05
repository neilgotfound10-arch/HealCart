import mongoose from "mongoose";

const PrescriptionSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    originalFileName: { type: String },
    verifiedAt: { type: Date },
    doctorName: { type: String },
    notes: { type: String },
  },
  { _id: false }
);

const HealthDataSchema = new mongoose.Schema(
  {
    age: { type: Number },
    weightKg: { type: Number },
    heightCm: { type: Number },
    bloodGroup: { type: String },
    diseases: [{ type: String }],
    mentalHealth: {
      stress: { type: Number, min: 0, max: 10 },
      sleep: { type: Number, min: 0, max: 10 },
      mood: { type: Number, min: 0, max: 10 },
    },
    ongoingTreatment: [
      {
        medicineId: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine" },
        dosage: { type: String },
        startDate: { type: Date },
        durationMonths: { type: Number, min: 0 },
      },
    ],
    appointments: [
      {
        title: { type: String, required: true },
        doctorName: { type: String },
        dateTime: { type: Date, required: true },
        location: { type: String },
        notes: { type: String },
      },
    ],
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },

    // Additional data captured from profile.
    healthData: { type: HealthDataSchema, default: () => ({}) },

    // Uploaded prescriptions (metadata only).
    prescriptions: { type: [PrescriptionSchema], default: () => [] },

    // Orders references.
    orders: [{ type: mongoose.Schema.Types.ObjectId, ref: "Order" }],

    // Included to match the assignment; actual items live in InventoryItem collection.
    medicineInventory: [{ type: mongoose.Schema.Types.ObjectId, ref: "MedicineInventory" }],
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);

