"use client";

import Image from "next/image";
import { motion } from "framer-motion";

/**
 * Compact photorealistic ceiling pendant lamp with gentle, restrained warm glow
 * feathered seamlessly into the dark obsidian section background.
 */
export default function PendantLampGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0.55 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.85, ease: "easeOut" }}
        className="relative h-[165px] sm:h-[195px] w-[290px] sm:w-[360px]"
        style={{
          maskImage:
            "radial-gradient(ellipse 68% 84% at 50% 34%, black 46%, transparent 92%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 84% at 50% 34%, black 46%, transparent 92%)",
        }}
      >
        <Image
          src="/uploads/categories/pendant-lamp.jpg"
          alt=""
          fill
          sizes="360px"
          className="object-cover object-top"
        />
      </motion.div>

      {/* Low, subtle warm light wash gently reaching the top edge of the category card */}
      <motion.div
        initial={{ opacity: 0.25 }}
        whileInView={{ opacity: 0.75 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.0, ease: "easeOut" }}
        className="absolute top-[78px] sm:top-[92px] h-32 w-[340px] sm:w-[480px] rounded-full bg-[radial-gradient(ellipse_at_top,rgba(255,235,198,0.14)_0%,rgba(255,235,198,0.04)_52%,transparent_78%)] blur-xl"
      />
    </div>
  );
}
