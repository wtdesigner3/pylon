"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Compact photorealistic ceiling pendant lamp with a gentle, restrained warm glow
 * and slow pendulum sway in air, feathered into the dark obsidian background.
 */
export default function PendantLampGlow() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center overflow-hidden"
    >
      {/* Fade-in container on scroll, decoupled from continuous pendulum motion */}
      <motion.div
        initial={{ opacity: 0.6 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.85, ease: "easeOut" }}
        className="relative -mt-2 flex justify-center"
      >
        {/* Top-anchored pendulum wrapper swinging fixture and warm glow together */}
        <motion.div
          initial={{ rotate: prefersReducedMotion ? 0 : -4.8 }}
          animate={
            prefersReducedMotion
              ? { rotate: 0 }
              : { rotate: [-4.8, 4.8, -4.8] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  duration: 4.8,
                  ease: "easeInOut",
                  repeat: Infinity,
                }
          }
          className="relative flex origin-top justify-center will-change-transform"
        >
          <div
            className="relative h-[168px] sm:h-[198px] w-[290px] sm:w-[360px]"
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
          </div>

          {/* Low, subtle warm light wash swinging harmoniously with the pendant */}
          <div className="absolute top-[78px] sm:top-[92px] h-32 w-[340px] sm:w-[480px] rounded-full bg-[radial-gradient(ellipse_at_top,rgba(255,235,198,0.14)_0%,rgba(255,235,198,0.04)_52%,transparent_78%)] opacity-75 blur-xl" />
        </motion.div>
      </motion.div>
    </div>
  );
}
