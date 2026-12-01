import mongoose from "mongoose";

const HomeAboutSchema = new mongoose.Schema(
  {
    title1: { type: String, default: "Some Words About Pylon Industries" },
    title2: { type: String, default: "Pylon Bath Fittings" },
    subtitle: { type: String, default: "EXPLORING THE QUALITY WAYS THROUGH DESIGN." },
    shortDescription: { type: String, default: "" },
    detailContent: { type: String, default: "" },
    experienceYears: { type: String, default: "15+" },
    experienceLabel1: { type: String, default: "WORKING" },
    experienceLabel2: { type: String, default: "EXPERIENCE" },
    experienceImage: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    leanTitle: { type: String, default: "How Do We Do It" },
    leanDescription: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.HomeAbout || mongoose.model("HomeAbout", HomeAboutSchema);
