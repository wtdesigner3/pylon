import { connectDB } from "@/lib/db";
import GlobalSetting from "@/app/models/GlobalSetting";
import { verifyToken } from "@/lib/auth";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { globalSettingsTextSchema, parseJsonSafe } from "@/lib/validate";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

function toPublicProjection(doc) {
  return {
    siteName: doc.siteName,
    tagline: doc.tagline,
    logoImage: doc.logoImage,
    favicon: doc.favicon,
    footerDescription: doc.footerDescription,
    primaryEmail: doc.primaryEmail,
    secondaryEmail: doc.secondaryEmail,
    primaryPhone: doc.primaryPhone,
    secondaryPhone: doc.secondaryPhone,
    whatsappNumber: doc.whatsappNumber,
    address: doc.address,
    catalogueTitle: doc.catalogueTitle,
    catalogueUrl: doc.catalogueUrl,
    showMrpGlobally: doc.showMrpGlobally,
    socialLinks: doc.socialLinks || [],
    isMaintenanceMode: doc.isMaintenanceMode,
    maintenanceMessage: doc.maintenanceMessage,
    emergencyShutdown: doc.emergencyShutdown,
  };
}

export async function GET(request) {
  try {
    await connectDB();
    let settings = await GlobalSetting.findOne().lean();
    if (!settings) {
      settings = (await GlobalSetting.create({})).toObject();
    }

    const user = await verifyToken(request);
    if (!user) {
      return Response.json({ success: true, data: toPublicProjection(settings) });
    }

    return Response.json({ success: true, data: settings });
  } catch (err) {
    return jsonError(err.message || "Failed to fetch settings", 500);
  }
}

export async function PUT(request) {
  return withPermission(request, "global_settings", "update", async ({ user, ip }) => {
    const fd = await request.formData();
    let settings = await GlobalSetting.findOne();
    if (!settings) settings = new GlobalSetting();

    const textPayload = {};
    const stringFields = [
      "siteName", "tagline", "adminTitle", "footerDescription",
      "primaryEmail", "secondaryEmail", "primaryPhone", "secondaryPhone",
      "whatsappNumber", "address", "catalogueTitle",
      "maintenanceMessage", "googleAnalyticsId", "googleTagManagerId",
      "googleSearchConsoleKey", "robotsTxt",
    ];
    for (const field of stringFields) {
      if (fd.has(field)) textPayload[field] = String(fd.get(field) || "");
    }
    for (const boolField of ["showMrpGlobally", "isMaintenanceMode", "emergencyShutdown"]) {
      if (fd.has(boolField)) textPayload[boolField] = fd.get(boolField) === "true";
    }

    const parsed = globalSettingsTextSchema.safeParse(textPayload);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid settings values.", 400);
    }

    Object.assign(settings, parsed.data);

    if (fd.has("socialLinks")) {
      const links = parseJsonSafe(fd.get("socialLinks"), []);
      if (Array.isArray(links)) settings.socialLinks = links;
    }

    const fileMappings = [
      ["logoImage", "settings", "logo"],
      ["adminLogo", "settings", "admin-logo"],
      ["favicon", "settings", "favicon"],
      ["catalogueFile", "catalogue", "pylon-catalogue"],
    ];

    for (const [formKey, folder, prefix] of fileMappings) {
      const file = fd.get(formKey);
      if (isUploadFile(file)) {
        const targetField = formKey === "catalogueFile" ? "catalogueUrl" : formKey;
        const oldUrl = settings[targetField];
        settings[targetField] = await uploadFile(file, folder, prefix);
        if (oldUrl && oldUrl.startsWith("/uploads/")) {
          await deleteFile(oldUrl);
        }
      }
    }

    await settings.save();
    await recordMutation("Updated Global Settings", "Global Settings", "Updated branding/contact/SEO settings", user, ip);
    return Response.json({ success: true, data: settings });
  });
}
