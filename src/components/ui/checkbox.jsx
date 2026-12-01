"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({ className = "", ...props }) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "peer h-4 w-4 shrink-0 rounded border border-[#DB2A27]/40 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-[#DB2A27] data-[state=checked]:bg-[#DB2A27] data-[state=checked]:text-white",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check className="h-3 w-3" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
