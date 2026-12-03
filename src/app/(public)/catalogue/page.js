import { redirect } from "next/navigation";
import { getPublicSettings } from "@/lib/public-data";

export const dynamic = "force-dynamic";

/**
 * Directs any legacy /catalogue visits straight to the configured PDF download file.
 */
export default async function CatalogueRedirectPage() {
  const settings = await getPublicSettings();
  const pdfUrl =
    settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";
  redirect(pdfUrl);
}
