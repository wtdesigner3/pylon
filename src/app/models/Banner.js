import mongoose from "mongoose";

const BannerSchema = new mongoose.Schema(
  {
    legacyId: { type: Number },
    eyebrow: { type: String, default: "" },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    url: { type: String, default: "/products" },
    buttonText: { type: String, default: "Explore Collection" },
    image: { type: String, default: "" },
    foregroundImage: { type: String, default: "" },
    alt: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Banner || mongoose.model("Banner", BannerSchema);
