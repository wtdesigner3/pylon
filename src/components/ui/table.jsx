import { cn } from "@/lib/utils";

export function Table({ className = "", ...props }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </div>
  );
}

export function TableHeader({ className = "", ...props }) {
  return <thead className={cn("bg-[#F6F7F8] border-b border-[#E2E4E8]", className)} {...props} />;
}

export function TableBody({ className = "", ...props }) {
  return <tbody className={cn("divide-y divide-slate-100", className)} {...props} />;
}

export function TableRow({ className = "", ...props }) {
  return <tr className={cn("hover:bg-[#F6F7F8]/70 transition-colors", className)} {...props} />;
}

export function TableHead({ className = "", ...props }) {
  return (
    <th
      className={cn(
        "h-11 px-4 text-left align-middle text-[11px] font-bold uppercase tracking-wider text-slate-500",
        className
      )}
      {...props}
    />
  );
}

export function TableCell({ className = "", ...props }) {
  return <td className={cn("px-4 py-3.5 align-middle text-xs sm:text-sm text-[#121417]", className)} {...props} />;
}
