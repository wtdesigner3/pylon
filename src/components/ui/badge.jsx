import { cn } from "@/lib/utils";

const VARIANTS = {
  default: "bg-[#DB2A27]/10 text-[#DB2A27] border-[#DB2A27]/20",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  destructive: "bg-red-50 text-red-700 border-red-200",
  secondary: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({ className = "", variant = "default", children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        VARIANTS[variant] || VARIANTS.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
