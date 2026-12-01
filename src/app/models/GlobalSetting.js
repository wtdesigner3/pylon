import mongoose from "mongoose";

const SocialLinkSchema = new mongoose.Schema(
  {
    platform: String,
    url: String,
    icon: String,
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const GlobalSettingSchema = new mongoose.Schema(
  {
    // Branding
    siteName: { type: String, default: "Pylon Bath Fittings" },
    tagline: { type: String, default: "Bathing Style with a Difference" },
    logoImage: { type: String, default: "/uploads/logo.png" },
    adminLogo: { type: String, default: "/uploads/fev-icon.png" },
    favicon: { type: String, default: "/uploads/fev-icon.png" },
    adminTitle: { type: String, default: "Pylon CMS" },
    footerDescription: {
      type: String,
      default:
        "Pylon Industries manufactures precision solid-brass faucets, showers, floor drainers, and luxury bath fittings in Delhi, India.",
    },

    // Contact
    primaryEmail: { type: String, default: "info@pylonbathware.com" },
    secondaryEmail: { type: String, default: "" },
    primaryPhone: { type: String, default: "+91 - 9873253613" },
    secondaryPhone: { type: String, default: "" },
    whatsappNumber: { type: String, default: "919873253613" },
    address: {
      type: String,
      default: "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085",
    },

    // Catalogue & Pricing Display
    catalogueTitle: { type: String, default: "Download Catalogue (2026–27)" },
    catalogueUrl: {
      type: String,
      default: "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf",
    },
    showMrpGlobally: { type: Boolean, default: false },

    // Social Media
    socialLinks: {
      type: [SocialLinkSchema],
      default: [
        {
          platform: "Facebook",
          url: "https://www.facebook.com/PylonBathIndustries",
          icon: "facebook",
          isActive: true,
        },
        {
          platform: "Instagram",
          url: "https://www.instagram.com/pylon_bath",
          icon: "instagram",
          isActive: true,
        },
      ],
    },

    // Maintenance Mode
    isMaintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: {
      type: String,
      default: "We are upgrading our catalog experience. Please check back shortly.",
    },
    emergencyShutdown: { type: Boolean, default: false },

    // Validated Tracking IDs only (never raw script HTML)
    googleAnalyticsId: { type: String, default: "" },
    googleTagManagerId: { type: String, default: "" },
    googleSearchConsoleKey: { type: String, default: "" },

    // Robots
    robotsTxt: {
      type: String,
      default: "User-agent: *\nAllow: /\nDisallow: /dashboard/\nDisallow: /api/\n\nSitemap: https://pylonbath.in/sitemap.xml",
    },
  },
  { timestamps: true }
);

export default mongoose.models.GlobalSetting ||
  mongoose.model("GlobalSetting", GlobalSettingSchema);
