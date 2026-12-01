"use client";

import { MessageCircle, FileText } from "lucide-react";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";

export default function FloatingActions({ whatsappNumber = "919873253613" }) {
  const { openEnquiryModal } = useEnquiryModal();
  const cleanWa = (whatsappNumber || "919873253613").replace(/\D/g, "");

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      <button
        type="button"
        onClick={() => openEnquiryModal({ enquiryType: "general" })}
        className="inline-flex items-center gap-2 rounded-full border border-[#DB2A27]/20 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#121417] shadow-lg backdrop-blur-md hover:border-[#DB2A27] hover:text-[#DB2A27] transition"
      >
        <FileText className="h-3.5 w-3.5 text-[#DB2A27]" />
        <span className="hidden sm:inline">Request Quote</span>
      </button>

      <a
        href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
          "Hello Pylon Bath Fittings, I would like information about your bathroom fittings and wholesale pricing."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Pylon Bath Fittings on WhatsApp"
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl hover:scale-105 hover:bg-[#1ebe5d] transition"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}
