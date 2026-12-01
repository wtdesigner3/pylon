"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { X } from "lucide-react";
import EnquiryForm from "@/components/features/EnquiryForm";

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

      {modalState.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121417]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pylon-enquiry-modal-title"
          onClick={closeEnquiryModal}
        >
          <div
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl border border-[#E2E4E8] bg-white p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E4E8] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DB2A27]">
                  Direct Manufacturer Desk
                </span>
                <h2
                  id="pylon-enquiry-modal-title"
                  className="mt-1 font-display text-xl md:text-2xl font-bold text-[#121417]"
                >
                  {preset.title || (preset.productName ? "Request Trade / Product Quote" : "Request a Quick Quote")}
                </h2>
                <p className="mt-1 text-xs md:text-sm text-slate-500">
                  {preset.subtitle || "Share your requirement for wholesale pricing, catalogues, or dealership inquiries."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEnquiryModal}
                aria-label="Close enquiry modal"
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <EnquiryForm
                key={`${preset.enquiryType || "general"}-${preset.productId || preset.productSku || preset.productName || "open"}`}
                variant="modal"
                preset={preset}
                whatsappNumber={whatsappNumber}
              />
            </div>
          </div>
        </div>
      )}
    </EnquiryModalContext.Provider>
  );
}
