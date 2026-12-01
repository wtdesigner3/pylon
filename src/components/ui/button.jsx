import { cn } from "@/lib/utils";

const VARIANTS = {
  default: "bg-[#DB2A27] text-white hover:bg-[#B91E1C] shadow-xs",
  destructive: "bg-[#DB2A27] text-white hover:bg-[#b82020] shadow-xs",
  outline: "border border-[#E2E4E8] bg-white text-[#121417] hover:bg-slate-50",
  secondary: "bg-slate-100 text-[#121417] hover:bg-slate-200",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-[#121417]",
};

const SIZES = {
  default: "h-9 px-4 py-2 text-xs font-semibold",
  sm: "h-8 px-3 text-xs font-medium",
  lg: "h-10 px-5 text-sm font-semibold",
  icon: "h-9 w-9 p-0",
};

export function Button({
  className = "",
  variant = "default",
  size = "default",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]/40 disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant] || VARIANTS.default,
        SIZES[size] || SIZES.default,
        className
      )}
      {...props}
    />
  );
}
