import mongoose from "mongoose";

const ProcessStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: String, default: "01" },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    sort: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.ProcessStep || mongoose.model("ProcessStep", ProcessStepSchema);
