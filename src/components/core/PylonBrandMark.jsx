import Link from "next/link";
import Image from "next/image";

/**
 * Brand wordmark lockup rendering the official Pylon Bath Fittings logo:
 * - variant="light": original white + Pylon Red (#DB2A27) transparent PNG (/uploads/logo.png)
 * - variant="dark": charcoal (#121417) + Pylon Red (#DB2A27) PNG (/uploads/logo-dark.png)
 */
export default function PylonBrandMark({
  variant = "light",
  compact = false,
  href = "/",
  className = "",
}) {
  const isLight = variant === "light";

  const inner = compact ? (
    <span
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#121417] font-display text-lg font-extrabold tracking-tight text-white shadow-sm select-none"
      aria-label="Pylon Bath Fittings"
    >
      P<span className="text-[#DB2A27]">.</span>
    </span>
  ) : (
    <span className={`inline-flex items-center select-none ${className}`}>
      <Image
        src={isLight ? "/uploads/logo.png" : "/uploads/logo-dark.png"}
        alt="Pylon Bath Fittings"
        width={375}
        height={89}
        priority
        className="h-9 sm:h-10 w-auto object-contain"
      />
    </span>
  );

  if (!href) return inner;

  return (
    <Link
      href={href}
      aria-label="Pylon Bath Fittings Home"
      className="inline-flex items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]"
    >
      {inner}
    </Link>
  );
}
