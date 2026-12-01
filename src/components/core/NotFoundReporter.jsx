"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function NotFoundReporter() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    fetch("/api/system/errors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: typeof document !== "undefined" ? document.referrer : "",
        statusCode: 404,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
