import mongoose from "mongoose";

const SpecItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, default: "", trim: true, index: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      default: null,
      index: true,
    },
    material: { type: String, default: "Solid Brass" },
    finish: { type: String, default: "Mirror Chrome" },
    cartridgeType: { type: String, default: "" },
    warranty: { type: String, default: "" },
    moq: { type: String, default: "" },
    dimensions: { type: String, default: "" },
    flowRate: { type: String, default: "" },
    packing: { type: String, default: "" },
    mrp: { type: Number, default: null },
    showMrp: { type: Boolean, default: false },
    specifications: { type: [SpecItemSchema], default: [] },
    description: { type: String, default: "" },
    extraContent: { type: String, default: "" },
    breadcrumb: { type: String, default: "" },
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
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

ProductSchema.index({ name: "text", sku: "text", material: "text", finish: "text" });

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
