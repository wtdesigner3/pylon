"use client";

import Image from "next/image";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";

export default function FooterCollaborateCta() {
  const { openEnquiryModal } = useEnquiryModal();

  return (
    <button
      type="button"
      onClick={() =>
        openEnquiryModal({
          enquiryType: "dealer",
          title: "Partner With Pylon",
          subtitle:
            "Connect with Pylon Industries for showroom dealership, wholesale rates, or architectural project supply.",
        })
      }
      className="group relative block w-full py-6 sm:py-10 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27] rounded-xl"
      aria-label="Open Pylon partnership and trade enquiry form"
    >
      {/* Monumental PYLON wordmark intersected by diagonal mirror-chrome spout */}
      <div className="relative flex w-full items-center justify-center overflow-visible">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-72 sm:h-48 sm:w-[440px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(219,42,39,0.16)_0%,transparent_70%)] opacity-80 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        />

        <span className="font-display relative z-10 block w-full select-none text-center text-[clamp(5.2rem,24.5vw,22rem)] font-bold uppercase tracking-[0.02em] leading-[0.84] text-white transition-colors duration-300 group-hover:text-[#F6F7F8]">
          PYLON
        </span>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 w-[175px] sm:w-[270px] md:w-[350px] lg:w-[440px] aspect-[730/515] -rotate-6 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-rotate-3"
        >
          <Image
            src="/uploads/home_products/footer-pylon-spout.png"
            alt=""
            fill
            sizes="(max-width: 640px) 175px, (max-width: 1024px) 350px, 440px"
            className="object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)]"
          />
        </div>
      </div>
    </button>
  );
}
