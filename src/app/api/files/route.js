import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function collectLocalFiles(dirPath, acc = []) {
  if (!fs.existsSync(dirPath)) return acc;
  for (const entry of fs.readdirSync(dirPath)) {
    if (entry.startsWith(".")) continue;
    const full = path.join(dirPath, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      collectLocalFiles(full, acc);
    } else {
      acc.push({ full, stat });
    }
  }
  return acc;
}

export async function GET(request) {
  return withPermission(request, "file_manager", "read", async () => {
    const useCloud =
      process.env.USE_CLOUD_STORAGE === "true" && Boolean(process.env.CLOUDINARY_CLOUD_NAME);

    if (useCloud) {
      const result = await cloudinary.api.resources({
        type: "upload",
        prefix: "pylon/",
        max_results: 500,
      });

      const files = (result.resources || []).map((res) => ({
        id: res.public_id,
        url: res.secure_url,
        format: res.format,
        sizeBytes: res.bytes,
        createdAt: res.created_at,
        source: "cloudinary",
      }));

      return Response.json({ success: true, data: files, source: "cloudinary" });
    }

    const publicRoot = path.resolve(process.cwd(), "public");
    const uploadsRoot = path.resolve(publicRoot, "uploads");
    const collected = collectLocalFiles(uploadsRoot);

    const files = collected
      .map(({ full, stat }) => {
        const rel = "/" + path.relative(publicRoot, full).replace(/\\/g, "/");
        return {
          id: rel,
          url: rel,
          format: path.extname(full).replace(".", "").toLowerCase(),
          sizeBytes: stat.size,
          createdAt: stat.birthtime,
          source: "local",
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return Response.json({ success: true, data: files, source: "local" });
  });
}

export async function DELETE(request) {
  return withPermission(request, "file_manager", "delete", async ({ user, ip }) => {
    const { searchParams } = new URL(request.url);
    const fileUrl = searchParams.get("url");
    if (!fileUrl) return jsonError("File URL is required", 400);

    await deleteFile(fileUrl);
    await recordMutation("Deleted File", "File Manager", `Deleted ${fileUrl}`, user, ip);
    return Response.json({ success: true, message: "File deleted successfully" });
  });
}
