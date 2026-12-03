import { Mail, Phone, Wrench } from "lucide-react";
import WhatsAppIcon from "@/components/core/WhatsAppIcon";
import PylonBrandMark from "@/components/core/PylonBrandMark";

export default function MaintenanceScreen({ settings }) {
  const phone = settings?.primaryPhone || "+91 - 9873253613";
  const email = settings?.primaryEmail || "info@pylonbathware.com";
  const whatsappDigits = (settings?.whatsappNumber || "919873253613").replace(/\D/g, "");
  const telDigits = phone.replace(/[^+\d]/g, "");

  return (
    <main className="min-h-screen bg-[#121417] text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:p-12 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-6">
          <PylonBrandMark variant="light" href="" />
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-200">
            <Wrench className="h-3.5 w-3.5" />
            Scheduled Maintenance
          </span>
        </div>

        <div className="mt-8 space-y-4">
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">
            Upgrading Your Architectural Bathware Experience
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            {settings?.maintenanceMessage ||
              "We are currently updating our digital catalogue and product specifications. Our sales and dealer support team remains available via phone, email, and WhatsApp."}
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <a
            href={`tel:${telDigits}`}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm text-slate-100 hover:bg-white/10 transition"
          >
            <Phone className="h-4 w-4 text-[#B91E1C]" />
            <span className="truncate">{phone}</span>
          </a>

          <a
            href={`mailto:${email}`}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm text-slate-100 hover:bg-white/10 transition"
          >
            <Mail className="h-4 w-4 text-[#B91E1C]" />
            <span className="truncate">{email}</span>
          </a>

          <a
            href={`https://wa.me/${whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#DB2A27] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#B91E1C] transition"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp Desk
          </a>
        </div>
      </div>
    </main>
  );
}
