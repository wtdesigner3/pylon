import { connectDB } from "@/lib/db";
import Enquiry from "@/app/models/Enquiry";
import { requirePermission } from "@/lib/auth";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

function csvCell(value) {
  let str = String(value ?? "").replace(/\r?\n/g, " ");
  // Prevent CSV formula injection (=, +, -, @, tab)
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(request) {
  const { error } = await requirePermission(request, "enquiries", "read");
  if (error) return error;

  try {
    await connectDB();
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();

    const headers = [
      "Date", "Status", "Enquiry Type", "Name", "Phone", "Email",
      "Company", "City", "Category", "Collection", "Product", "SKU",
      "Quantity", "Message", "Source Page",
    ];

    const rows = enquiries.map((eq) =>
      [
        new Date(eq.createdAt).toISOString(),
        eq.status || "new",
        eq.enquiryType || "general",
        eq.name,
        eq.phone,
        eq.email,
        eq.companyName,
        eq.city,
        eq.categoryName,
        eq.collectionName,
        eq.productName,
        eq.productSku,
        eq.quantity,
        eq.message,
        eq.sourcePage,
      ]
        .map(csvCell)
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="pylon-enquiries.csv"',
      },
    });
  } catch (err) {
    return jsonError(err.message || "Export failed", 500);
  }
}
