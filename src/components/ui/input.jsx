import { cn } from "@/lib/utils";

export function Input({ className = "", type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-xl border border-[#E2E4E8] bg-white px-3 py-2 text-sm text-[#121417] placeholder:text-slate-400 focus:border-[#DB2A27] focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
