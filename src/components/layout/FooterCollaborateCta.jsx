"use client";

import { ArrowUpRight } from "lucide-react";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";

export default function FooterCollaborateCta() {
  const { openEnquiryModal } = useEnquiryModal();

  return (
    <button
      type="button"
      onClick={() =>
        openEnquiryModal({
          enquiryType: "dealer",
          title: "Let’s Collaborate",
          subtitle:
            "Partner with Pylon Industries for showroom dealership, wholesale rates, or architectural project supply.",
        })
      }
      className="group relative w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27] rounded-2xl"
      aria-label="Open collaboration and trade enquiry form"
    >
      <div className="flex items-end justify-between gap-4 overflow-hidden">
        <span className="font-display block w-full select-none whitespace-nowrap text-[clamp(2.9rem,12.2vw,9.8rem)] font-light tracking-[-0.035em] leading-[0.9] text-white transition-colors duration-300 group-hover:text-slate-100">
          Let<span className="text-[#DB2A27]">’</span>s Collaborate
        </span>
        <ArrowUpRight
          className="hidden sm:block h-10 w-10 lg:h-14 lg:w-14 shrink-0 text-white/40 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#DB2A27] mb-2"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
