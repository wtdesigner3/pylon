import mongoose from "mongoose";

const AchievementSchema = new mongoose.Schema(
  {
    legacyId: { type: Number },
    number: { type: Number, required: true },
    suffix: { type: String, default: "+" },
    title: { type: String, required: true },
    icon: { type: String, default: "Award" },
    sort: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Achievement || mongoose.model("Achievement", AchievementSchema);
