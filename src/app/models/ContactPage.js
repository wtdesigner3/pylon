import mongoose from "mongoose";

const LocationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const ContactPageSchema = new mongoose.Schema(
  {
    headerTitle: { type: String, default: "Contact Us" },
    headerImage: { type: String, default: "" },
    contactSubTitle: { type: String, default: "Get In Touch" },
    contactTitle: { type: String, default: "Let's Build Your Bathroom Vision" },
    contactDescription: {
      type: String,
      default:
        "Reach out to Pylon Industries for bulk trade pricing, dealership enquiries, architectural specifications, or product support.",
    },
    mapIframeUrl: { type: String, default: "" },
    locations: { type: [LocationSchema], default: [] },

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

export default mongoose.models.ContactPage || mongoose.model("ContactPage", ContactPageSchema);
