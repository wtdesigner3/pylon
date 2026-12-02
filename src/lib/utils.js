import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Strips CMS HTML markup and MOQ boilerplate into a concise card summary.
 */
export function cleanProductSummary(product) {
  const raw = String(product?.description || product?.shortDescription || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/minimum order quantity\s*:\s*\d+\s*pieces?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (raw) return raw;
  const line = product?.subcategory?.name || product?.category?.name || "Bath Fitting";
  const material = product?.material || "Solid Brass";
  const finish = product?.finish || "Mirror Chrome";
  return `${line} engineered in ${material} with ${finish} finish.`;
}
