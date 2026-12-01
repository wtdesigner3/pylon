import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 30 * 1024 * 1024;  // 30 MB

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function sanitizeSegment(segment) {
  return String(segment || "general")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");
}

function sanitizeFileName(fileName) {
  const base = path.basename(String(fileName || "upload.jpg"));
  return base.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
}

/**
 * Inspect magic bytes so spoofed Content-Type or extensions are rejected.
 */
function detectFileKindByMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  return null;
}

export function isUploadFile(file) {
  return Boolean(
    file &&
      typeof file !== "string" &&
      file.size > 0 &&
      typeof file.arrayBuffer === "function"
  );
}

/**
 * Validate and upload image (JPG/PNG/WEBP) or PDF safely to Cloudinary or local /public/uploads.
 */
export async function uploadFile(file, folder = "uploads", prefix = "") {
  if (!isUploadFile(file)) {
    throw new Error("Invalid file provided.");
  }

  const originalName = sanitizeFileName(file.name || "upload.jpg");
  const ext = path.extname(originalName).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error("Unsupported file type. Allowed formats: JPG, JPEG, PNG, WEBP, PDF.");
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error("Invalid MIME type.");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const detectedMime = detectFileKindByMagicBytes(buffer);
  if (!detectedMime) {
    throw new Error("File signature verification failed. Upload must be a valid JPG, PNG, WEBP, or PDF.");
  }

  const isPdf = detectedMime === "application/pdf";
  if (isPdf && ext !== ".pdf") {
    throw new Error("Extension mismatch for PDF file.");
  }
  if (!isPdf && ext === ".pdf") {
    throw new Error("Extension mismatch for image file.");
  }

  const maxLimit = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (buffer.length > maxLimit) {
    throw new Error(`File exceeds maximum allowed size (${isPdf ? "30 MB" : "5 MB"}).`);
  }

  const safeFolder = sanitizeSegment(folder) || "misc";
  const safePrefix = prefix ? `${sanitizeSegment(prefix)}-` : "";
  const finalFileName = `${Date.now()}-${safePrefix}${originalName}`;

  const useCloud =
    process.env.USE_CLOUD_STORAGE === "true" &&
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  if (useCloud) {
    return new Promise((resolve, reject) => {
      const parts = finalFileName.split(".");
      const publicId =
        parts.length > 1 && !isPdf ? parts.slice(0, -1).join(".") : finalFileName;

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `pylon/${safeFolder}`,
          public_id: publicId,
          resource_type: isPdf ? "raw" : "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result.secure_url);
        }
      );

      uploadStream.end(buffer);
    });
  }

  const uploadRoot = path.resolve(process.cwd(), "public", "uploads");
  const targetDir = path.resolve(uploadRoot, safeFolder);
  if (!targetDir.startsWith(uploadRoot)) {
    throw new Error("Invalid upload directory.");
  }

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const targetFile = path.resolve(targetDir, finalFileName);
  if (!targetFile.startsWith(targetDir + path.sep)) {
    throw new Error("Invalid target file path.");
  }

  fs.writeFileSync(targetFile, buffer);
  return `/uploads/${safeFolder}/${finalFileName}`;
}

/**
 * Safely delete an uploaded asset from Cloudinary or /public/uploads (blocks path traversal).
 */
export async function deleteFile(fileUrl) {
  if (!fileUrl || typeof fileUrl !== "string") return;

  if (
    fileUrl.startsWith("https://res.cloudinary.com/") &&
    process.env.USE_CLOUD_STORAGE === "true" &&
    process.env.CLOUDINARY_CLOUD_NAME
  ) {
    try {
      const resourceMatch = fileUrl.match(/\/(image|raw|video)\/upload\//);
      const resourceType = resourceMatch ? resourceMatch[1] : "image";
      const uploadIndex = fileUrl.indexOf("/upload/");
      if (uploadIndex === -1) return;

      let afterUpload = fileUrl.substring(uploadIndex + 8);
      afterUpload = afterUpload.replace(/^v\d+\//, "");
      const publicId =
        resourceType === "raw"
          ? afterUpload
          : afterUpload.substring(0, afterUpload.lastIndexOf(".")) || afterUpload;

      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      console.error("[Cloudinary] Deletion error:", err.message);
    }
    return;
  }

  if (fileUrl.startsWith("/uploads/")) {
    const uploadRoot = path.resolve(process.cwd(), "public", "uploads");
    const relative = fileUrl.replace(/^\/uploads\//, "");
    const resolved = path.resolve(uploadRoot, relative);
    if (!resolved.startsWith(uploadRoot + path.sep)) {
      throw new Error("Forbidden path traversal attempt.");
    }
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      fs.unlinkSync(resolved);
    }
  }
}
