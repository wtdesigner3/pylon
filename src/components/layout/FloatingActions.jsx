"use client";

import WhatsAppIcon from "@/components/core/WhatsAppIcon";

export default function FloatingActions({ whatsappNumber = "919873253613" }) {
  const cleanWa = (whatsappNumber || "919873253613").replace(/\D/g, "");

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      <a
        href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
          "Hello Pylon Bath Fittings, I would like information about your bathroom fittings and wholesale pricing."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Pylon Bath Fittings on WhatsApp"
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl hover:scale-105 hover:bg-[#1ebe5d] transition"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </div>
  );
}
