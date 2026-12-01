import mongoose from "mongoose";

const BlogSchema = new mongoose.Schema(
  {
    legacyId: { type: Number },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    coverImage: { type: String, default: "" },
    alt: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    content: { type: String, default: "" },
    author: { type: String, default: "Pylon Editorial Team" },
    category: { type: String, default: "Industry Guide" },
    tags: { type: [String], default: [] },
    isPublished: { type: Boolean, default: true, index: true },
    sort: { type: Number, default: 0 },
    publishedAt: { type: Date, default: Date.now },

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

export default mongoose.models.Blog || mongoose.model("Blog", BlogSchema);
