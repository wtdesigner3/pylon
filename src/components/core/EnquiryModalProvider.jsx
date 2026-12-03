"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import PylonBrandMark from "@/components/core/PylonBrandMark";
import EnquiryForm from "@/components/features/EnquiryForm";

const POPUP_PRODUCT_IMG = "/uploads/catalogue-2026/aqua-wall-mixer-l-bend.png";

const EnquiryModalContext = createContext({
  openEnquiryModal: () => {},
  closeEnquiryModal: () => {},
});

export function useEnquiryModal() {
  return useContext(EnquiryModalContext);
}

export default function EnquiryModalProvider({ children, whatsappNumber = "919873253613" }) {
  const [modalState, setModalState] = useState({ open: false, preset: {} });

  const openEnquiryModal = useCallback((preset = {}) => {
    setModalState({ open: true, preset });
  }, []);

  const closeEnquiryModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    if (!modalState.open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeEnquiryModal();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [modalState.open, closeEnquiryModal]);

  const preset = modalState.preset || {};

  return (
    <EnquiryModalContext.Provider value={{ openEnquiryModal, closeEnquiryModal }}>
      {children}

      <AnimatePresence>
        {modalState.open && (
          <motion.div
            key="pylon-enquiry-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 z-50 flex items-start md:items-center justify-center overflow-y-auto bg-[#0B0C0E]/75 px-3.5 pt-11 pb-6 sm:p-6 md:pt-14 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pylon-enquiry-modal-title"
            onClick={closeEnquiryModal}
          >
            <motion.div
              key="pylon-enquiry-dialog"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              data-popup-card="true"
              className="relative my-auto w-full max-w-[800px] rounded-[24px] md:rounded-[28px] border border-white/20 bg-white shadow-[0_32px_90px_-14px_rgba(0,0,0,0.6)]"
            >
              {/* Circular Close Button */}
              <button
                type="button"
                onClick={closeEnquiryModal}
                aria-label="Close enquiry modal"
                className="absolute right-3.5 top-3.5 md:right-4 md:top-4 z-30 flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-full bg-[#EEF0F4] text-[#121417] shadow-xs transition hover:bg-[#121417] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12 md:items-stretch">
                {/* Left Column (Desktop) / Compact Top Stage Banner (Mobile): Sculpted 3D Cutout */}
                <div className="relative flex p-3 pb-0 md:p-3.5 md:col-span-5 md:pb-3.5 md:pr-0">
                  <div className="relative flex w-full flex-1 flex-row md:flex-col items-end md:items-stretch justify-between md:justify-end min-h-[118px] sm:min-h-[136px] md:min-h-[260px] rounded-[18px] md:rounded-[22px] bg-gradient-to-br from-[#161920] via-[#222732] to-[#0D0F13] px-4 py-3.5 md:p-5">
                    {/* Clipped ambient light layers so container corners stay crisp while cutout overflows */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px] md:rounded-[22px]"
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 48%, rgba(0,0,0,0) 76%)",
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(circle at 85% 92%, rgba(219,42,39,0.22) 0%, transparent 55%)",
                        }}
                      />
                    </div>

                    {/* Official Pylon Logo (Bottom-Left on both Mobile & Desktop) */}
                    <div className="relative z-20 order-1 md:order-2 md:mt-auto flex items-center justify-start md:pt-2">
                      <PylonBrandMark variant="light" href={null} />
                    </div>

                    {/* Floating 3D Chrome Cutout breaking cleanly above the top edge */}
                    <div className="pointer-events-none relative z-20 order-2 md:order-1 -mt-10 mr-7 sm:mr-9 md:mr-0 md:mb-0 md:absolute md:inset-x-3 md:-top-16 md:bottom-20 md:mt-0 flex justify-center md:items-center">
                      {/* Soft pedestal ground shadow */}
                      <div
                        aria-hidden="true"
                        className="hidden md:block absolute -bottom-1 left-1/2 h-5 w-40 -translate-x-1/2 rounded-full bg-black/65 blur-xl"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={POPUP_PRODUCT_IMG}
                        alt="Pylon Solid Brass Bath Fitting"
                        className="relative h-32 sm:h-36 md:h-full md:w-full object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.65)] transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column: Clean Trade / Product Enquiry Form */}
                <div className="md:col-span-7 p-4 pt-3.5 sm:p-6 md:p-7">
                  <div className="md:pr-10">
                    <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#DB2A27]">
                      Direct Manufacturer Desk
                    </span>
                    <h2
                      id="pylon-enquiry-modal-title"
                      className="mt-1 font-display text-xl sm:text-2xl md:text-[28px] font-bold tracking-tight leading-tight text-[#121417]"
                    >
                      Request a Quick Quote
                    </h2>
                    <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-[#5C6470]">
                      Share your requirement for wholesale pricing, catalogues, or dealership inquiries.
                    </p>
                  </div>

                  <div className="mt-3.5 sm:mt-4 md:mt-5">
                    <EnquiryForm
                      key={`${preset.enquiryType || "general"}-${preset.productId || preset.productSku || preset.productName || "open"}`}
                      variant="modal"
                      preset={preset}
                      whatsappNumber={whatsappNumber}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </EnquiryModalContext.Provider>
  );
}
