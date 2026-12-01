import mongoose from "mongoose";

const PageVisitSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, index: true },
    device: { type: String, enum: ["desktop", "mobile", "tablet"], default: "desktop" },
    browser: { type: String, default: "Other" },
    os: { type: String, default: "Other" },
    sessionId: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.PageVisit || mongoose.model("PageVisit", PageVisitSchema);
