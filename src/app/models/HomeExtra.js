import mongoose from "mongoose";

const HomeExtraSchema = new mongoose.Schema(
  {
    productBadge: { type: String, default: "Collections" },
    productTitle: { type: String, default: "Signature Bath Fittings" },
    productSubtitle: { type: String, default: "" },
    collectionsBadge: { type: String, default: "Signature Collection" },
    collectionsTitle: { type: String, default: "Top Pick Products" },
    collectionsSubtitle: {
      type: String,
      default: "Represent the perfect blend of solid-brass craft & architectural precision",
    },
    processBadge: { type: String, default: "Manufacturing Excellence" },
    processTitle: { type: String, default: "How We Craft Precision" },
    processSubtitle: { type: String, default: "" },
    testimonialBadge: { type: String, default: "Client Stories" },
    testimonialTitle: { type: String, default: "What Our Partners & Customers Say" },
    testimonialSubtitle: { type: String, default: "" },
    ctaTitle: { type: String, default: "Partner With Pylon Industries" },
    ctaSubtitle: {
      type: String,
      default: "Looking for bulk orders, dealership opportunities, or project specifications? Get our 2026–27 catalogue and tailored pricing.",
    },
    ctaButtonText: { type: String, default: "Request Trade Quote" },
    ctaButtonUrl: { type: String, default: "/contact" },
  },
  { timestamps: true }
);

export default mongoose.models.HomeExtra || mongoose.model("HomeExtra", HomeExtraSchema);
