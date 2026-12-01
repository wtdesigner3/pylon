import { Resend } from "resend";
import { escapeHtml } from "./sanitize";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey === "YOUR_NEW_RESEND_API_KEY") return null;
  return new Resend(apiKey);
}

function renderEmailShell(title, bodyHtml) {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://pylonbath.in").replace(/\/$/, "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7f9;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
  <div style="max-width:620px;margin:32px auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e4e8;box-shadow:0 6px 24px rgba(18,20,23,0.08);">
    <div style="background:#121417;padding:24px 28px;text-align:center;border-bottom:3px solid #DB2A27;">
      <div style="font-size:22px;font-weight:800;letter-spacing:2px;color:#ffffff;">PYLON<span style="color:#DB2A27;">.</span> BATH FITTINGS</div>
      <div style="font-size:13px;color:#cbd5e1;margin-top:4px;">${escapeHtml(title)}</div>
    </div>
    <div style="padding:28px;">
      ${bodyHtml}
    </div>
    <div style="background:#f6f7f8;padding:18px 28px;border-top:1px solid #e2e4e8;text-align:center;font-size:12px;color:#64748b;">
      Pylon Industries &bull; Mangolpuri Industrial Area, Delhi &bull; <a href="${escapeHtml(baseUrl)}" style="color:#DB2A27;text-decoration:none;">${escapeHtml(baseUrl)}</a>
    </div>
  </div>
</body>
</html>`;
}

export async function sendEnquiryNotification(enquiry, recipientOverride = null) {
  const resend = getResendClient();
  if (!resend) {
    console.warn("[email] RESEND_API_KEY not configured — skipped sending notification email.");
    return { skipped: true };
  }

  const fromEmail = process.env.EMAIL_SEND_FROM || "onboarding@resend.dev";
  const toEmail = recipientOverride || process.env.EMAIL_SEND_TO;
  if (!toEmail) {
    console.warn("[email] EMAIL_SEND_TO not configured — skipped sending notification email.");
    return { skipped: true };
  }

  const rows = [
    ["Enquiry Type", enquiry.enquiryType || "General"],
    ["Contact Name", enquiry.name],
    ["Phone", enquiry.phone],
    ["Email", enquiry.email || "—"],
    ["Company / Firm", enquiry.companyName || "—"],
    ["City / State", enquiry.city || "—"],
    ["Category", enquiry.categoryName || "—"],
    ["Collection", enquiry.collectionName || "—"],
    ["Product", enquiry.productName ? `${enquiry.productName}${enquiry.productSku ? ` (${enquiry.productSku})` : ""}` : "—"],
    ["Quantity / MOQ", enquiry.quantity || "—"],
    ["Message", enquiry.message || "—"],
  ];

  const tableRows = rows
    .map(
      ([label, val]) => `
      <tr>
        <th style="text-align:left;padding:10px 12px;background:#f8fafc;border-bottom:1px solid #e5e7eb;color:#475569;font-size:13px;width:36%;">${escapeHtml(label)}</th>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#0f172a;font-size:14px;">${escapeHtml(val)}</td>
      </tr>`
    )
    .join("");

  const html = renderEmailShell(
    "New Website Enquiry Received",
    `<p style="margin:0 0 18px;font-size:15px;color:#334155;">A new enquiry was submitted via the Pylon Bath Fittings website.</p>
     <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
       <tbody>${tableRows}</tbody>
     </table>`
  );

  const subjectTarget = enquiry.productName || enquiry.enquiryType || "Website Contact";
  return resend.emails.send({
    from: `Pylon Bath Fittings <${fromEmail}>`,
    to: [toEmail],
    subject: `New Pylon Enquiry: ${subjectTarget} — ${enquiry.name}`,
    html,
    ...(enquiry.email ? { replyTo: enquiry.email } : {}),
  });
}

export async function sendTestEmail(toAddress, subject, htmlBody) {
  const resend = getResendClient();
  if (!resend) {
    throw new Error("RESEND_API_KEY is not configured in your environment.");
  }
  const fromEmail = process.env.EMAIL_SEND_FROM || "onboarding@resend.dev";
  return resend.emails.send({
    from: `Pylon Admin <${fromEmail}>`,
    to: [toAddress],
    subject: `[TEST] ${subject || "Pylon Email Preview"}`,
    html: htmlBody,
  });
}
