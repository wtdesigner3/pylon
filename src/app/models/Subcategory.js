import mongoose from "mongoose";

const SubcategorySchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    bannerImage: { type: String, default: "" },
    alt: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false },
    isNew2026: { type: Boolean, default: false },
    sort: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },

    // SEO
    metatag: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    metakeywords: { type: [String], default: [] },
    canonicalUrl: { type: String, default: "" },
    ogTitle: { type: String, default: "" },
    ogDescription: { type: String, default: "" },
    twitterCard: { type: String, default: "summary_large_image" },
    robots: { type: String, default: "index, follow" },
    schemaMarkup: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.models.Subcategory || mongoose.model("Subcategory", SubcategorySchema);
