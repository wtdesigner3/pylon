"use client";

import { useEffect, useId, useRef, useState } from "react";
import Script from "next/script";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import WhatsAppIcon from "@/components/core/WhatsAppIcon";

const ENQUIRY_TYPES = [
  { value: "product", label: "Product Quote" },
  { value: "dealer", label: "Dealership" },
  { value: "project", label: "Project / Bulk" },
  { value: "general", label: "General Query" },
];

export default function EnquiryForm({
  variant = "full", // "full" | "contact" | "modal" | "inline" | "footer"
  preset = {},
  whatsappNumber = "919873253613",
  onSuccess,
}) {
  const isFooter = variant === "footer";
  const isContact = variant === "contact";
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const widgetRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);
  const formId = useId();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    companyName: "",
    city: "",
    enquiryType: preset.enquiryType || (isFooter ? "footer" : "general"),
    categoryName: preset.categoryName || "",
    collectionName: preset.collectionName || "",
    productName: preset.productName || "",
    productSku: preset.productSku || "",
    productId: preset.productId || null,
    quantity: "",
    message:
      preset.defaultMessage ||
      (preset.productName
        ? `Please share wholesale pricing, MOQ, and dispatch timeline for ${preset.productName}${
            preset.productSku ? ` (${preset.productSku})` : ""
          }.`
        : ""),
    websiteUrl: "", // honeypot
  });

  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Mount Cloudflare Turnstile when configured
  useEffect(() => {
    if (!turnstileSiteKey || typeof window === "undefined") return;
    let mounted = true;

    const renderWidget = () => {
      if (!mounted || !widgetRef.current || !window.turnstile) return;
      if (turnstileWidgetIdRef.current !== null) return;
      try {
        turnstileWidgetIdRef.current = window.turnstile.render(widgetRef.current, {
          sitekey: turnstileSiteKey,
          theme: isFooter ? "dark" : "light",
          callback: (token) => mounted && setTurnstileToken(token),
          "expired-callback": () => mounted && setTurnstileToken(""),
        });
      } catch {
        // Turnstile widget already mounted
      }
    };

    if (window.turnstile) {
      renderWidget();
    }
    const timer = setInterval(() => {
      if (window.turnstile) {
        renderWidget();
        clearInterval(timer);
      }
    }, 300);

    return () => {
      mounted = false;
      clearInterval(timer);
      if (turnstileWidgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {}
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [turnstileSiteKey, isFooter]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (turnstileSiteKey && !turnstileToken) {
      setError("Please complete the human verification check first.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sourcePage: typeof window !== "undefined" ? window.location.pathname : "",
          turnstileToken,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please verify your details.");
        return;
      }

      setSubmitted(true);
      setTurnstileToken("");
      if (onSuccess) onSuccess(data);
    } catch {
      setError("Network error while sending enquiry. Please call or WhatsApp our desk directly.");
    } finally {
      setSubmitting(false);
    }
  }

  const waClean = (whatsappNumber || "919873253613").replace(/\D/g, "");
  const waText = encodeURIComponent(
    form.productName
      ? `Hello Pylon Team, I just submitted an enquiry for ${form.productName}${
          form.productSku ? ` (${form.productSku})` : ""
        }. Name: ${form.name}, Phone: ${form.phone}.`
      : `Hello Pylon Team, I submitted an enquiry on your website. Name: ${form.name}, Phone: ${form.phone}.`
  );

  if (submitted) {
    return (
      <div
        className={`rounded-2xl border p-6 text-center ${
          isFooter
            ? "border-emerald-400/30 bg-emerald-950/40 text-white"
            : "border-emerald-200 bg-emerald-50/70 text-[#121417]"
        }`}
      >
        <CheckCircle2
          className={`mx-auto h-10 w-10 ${isFooter ? "text-emerald-400" : "text-emerald-600"}`}
        />
        <h3 className="mt-3 font-display text-lg font-bold">Enquiry Received</h3>
        <p className={`mt-1.5 text-sm ${isFooter ? "text-slate-300" : "text-slate-600"}`}>
          Thank you, {form.name}. Our sales & dealer support team will respond shortly.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`https://wa.me/${waClean}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#DB2A27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91E1C] transition"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            Fast-Track via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setForm((prev) => ({ ...prev, name: "", phone: "", email: "", quantity: "", message: "" }));
            }}
            className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
              isFooter
                ? "border-white/20 text-slate-200 hover:bg-white/10"
                : "border-slate-300 text-slate-700 hover:bg-white"
            }`}
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  const isModal = variant === "modal";
  const inputBase = isFooter
    ? "w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#B91E1C] focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#B91E1C]/40"
    : isContact
      ? "w-full rounded-xl border border-[#D4D9E2] bg-[#F4F5F8] px-4 py-2.5 text-sm text-[#121417] placeholder:text-slate-400 transition focus:border-[#121417] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#121417]/10"
      : isModal
        ? "w-full rounded-xl border border-[#E2E4E8] bg-white px-3 py-2 sm:px-3.5 sm:py-2.5 text-[13px] sm:text-sm text-[#121417] placeholder:text-slate-400 focus:border-[#DB2A27] focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15"
        : "w-full rounded-xl border border-[#E2E4E8] bg-white px-3.5 py-2.5 text-sm text-[#121417] placeholder:text-slate-400 focus:border-[#DB2A27] focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15";

  return (
    <>
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="lazyOnload"
        />
      )}

      <form onSubmit={handleSubmit} className={isModal ? "space-y-2.5 sm:space-y-3.5" : "space-y-3.5"} noValidate>
        {/* Product summary context pill when triggered for a SKU */}
        {form.productName && !isFooter && (
          <div className="rounded-xl border border-[#DB2A27]/15 bg-[#F6F7F8] px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs text-slate-700">
            <span className="font-semibold text-[#DB2A27]">Selected Item:</span>{" "}
            <span className="font-medium text-[#121417]">{form.productName}</span>
            {form.productSku && (
              <span className="ml-2 rounded bg-[#DB2A27]/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#DB2A27]">
                {form.productSku}
              </span>
            )}
          </div>
        )}

        {/* Enquiry type pills (full modal/page only; omitted in streamlined contact variant) */}
        {!isFooter && variant === "full" && (
          <div>
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
              Enquiry Type
            </span>
            <div className="flex flex-wrap gap-2">
              {ENQUIRY_TYPES.map((t) => {
                const active = form.enquiryType === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, enquiryType: t.value }))}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#DB2A27] text-white shadow-sm"
                        : "border border-[#E2E4E8] bg-white text-slate-600 hover:border-[#121417]/40 hover:text-[#121417]"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Honeypot field for bot trapping */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`${formId}-website`}>Website URL</label>
          <input
            id={`${formId}-website`}
            name="websiteUrl"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.websiteUrl}
            onChange={handleChange("websiteUrl")}
          />
        </div>

        <div className={`grid ${isModal ? "grid-cols-2 gap-2.5 sm:gap-3" : "grid-cols-1 gap-3 sm:grid-cols-2"}`}>
          <div>
            <label
              htmlFor={`${formId}-name`}
              className={`mb-1 block ${isModal ? "text-[11px] sm:text-xs" : "text-xs"} font-medium ${isFooter ? "text-slate-300" : "text-slate-700"}`}
            >
              Full Name <span className="text-[#DB2A27]">*</span>
            </label>
            <input
              id={`${formId}-name`}
              type="text"
              required
              placeholder="Your full name"
              value={form.name}
              onChange={handleChange("name")}
              className={inputBase}
            />
          </div>

          <div>
            <label
              htmlFor={`${formId}-phone`}
              className={`mb-1 block ${isModal ? "text-[11px] sm:text-xs" : "text-xs"} font-medium ${isFooter ? "text-slate-300" : "text-slate-700"}`}
            >
              Phone / WhatsApp <span className="text-[#DB2A27]">*</span>
            </label>
            <input
              id={`${formId}-phone`}
              type="tel"
              required
              placeholder="+91 98XXXXXXXX"
              value={form.phone}
              onChange={handleChange("phone")}
              className={inputBase}
            />
          </div>
        </div>

        {!isFooter && (
          <div className={`grid ${isModal ? "grid-cols-2 gap-2.5 sm:gap-3" : "grid-cols-1 gap-3 sm:grid-cols-2"}`}>
            <div>
              <label htmlFor={`${formId}-email`} className={`mb-1 block ${isModal ? "text-[11px] sm:text-xs" : "text-xs"} font-medium text-slate-700`}>
                Email Address
              </label>
              <input
                id={`${formId}-email`}
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={handleChange("email")}
                className={inputBase}
              />
            </div>

            <div>
              <label htmlFor={`${formId}-city`} className={`mb-1 block ${isModal ? "text-[11px] sm:text-xs" : "text-xs"} font-medium text-slate-700`}>
                City / State
              </label>
              <input
                id={`${formId}-city`}
                type="text"
                placeholder="e.g., New Delhi, Mumbai"
                value={form.city}
                onChange={handleChange("city")}
                className={inputBase}
              />
            </div>
          </div>
        )}

        {!isFooter && variant !== "modal" && (variant === "full" || form.enquiryType === "dealer" || form.enquiryType === "project") && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`${formId}-company`} className="mb-1 block text-xs font-medium text-slate-700">
                Firm / Showroom / Project Name
              </label>
              <input
                id={`${formId}-company`}
                type="text"
                placeholder="Optional company name"
                value={form.companyName}
                onChange={handleChange("companyName")}
                className={inputBase}
              />
            </div>

            <div>
              <label htmlFor={`${formId}-qty`} className="mb-1 block text-xs font-medium text-slate-700">
                Estimated Quantity / Volume
              </label>
              <input
                id={`${formId}-qty`}
                type="text"
                placeholder="e.g., 50 pcs / Showroom stock"
                value={form.quantity}
                onChange={handleChange("quantity")}
                className={inputBase}
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor={`${formId}-message`}
            className={`mb-1 block ${isModal ? "text-[11px] sm:text-xs" : "text-xs"} font-medium ${isFooter ? "text-slate-300" : "text-slate-700"}`}
          >
            {isContact ? "Message Us" : "Requirement Details"}{" "}
            <span className="text-[#DB2A27]">*</span>
          </label>
          <textarea
            id={`${formId}-message`}
            rows={isFooter || variant === "modal" ? 2 : isContact ? 4 : 3}
            required
            placeholder={
              isFooter
                ? "Tell us what products or dealership info you need..."
                : isContact
                  ? "Write your message or enquiry details here..."
                  : "Share SKU codes, finish requirements, or project timeline..."
            }
            value={form.message}
            onChange={handleChange("message")}
            className={inputBase}
          />
        </div>

        {turnstileSiteKey && <div ref={widgetRef} className="pt-1" />}

        {error && (
          <p
            role="alert"
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              isFooter
                ? "border border-red-400/30 bg-red-500/15 text-red-200"
                : "border border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`inline-flex w-full items-center justify-center gap-2 text-sm font-semibold transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91E1C] disabled:opacity-60 ${
            isContact || variant === "modal"
              ? "rounded-full bg-[#121417] px-6 py-3 sm:py-3.5 text-white shadow-sm hover:bg-[#DB2A27]"
              : isFooter
                ? "rounded-xl bg-[#DB2A27] px-5 py-3 text-white hover:bg-[#b82020]"
                : "rounded-xl bg-[#DB2A27] px-5 py-3 text-white shadow-sm hover:bg-[#B91E1C]"
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Enquiry...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Enquiry
            </>
          )}
        </button>
      </form>
    </>
  );
}
