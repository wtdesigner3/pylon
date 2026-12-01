import mongoose from "mongoose";

const TestimonialSchema = new mongoose.Schema(
  {
    legacyId: { type: Number },
    name: { type: String, required: true },
    location: { type: String, default: "" },
    role: { type: String, default: "Verified Customer" },
    quote: { type: String, required: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    avatar: { type: String, default: "" },
    sort: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Testimonial || mongoose.model("Testimonial", TestimonialSchema);
