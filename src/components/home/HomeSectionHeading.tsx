"use client";

import { motion } from "framer-motion";

interface HomeSectionHeadingProps {
  title: string;
  description: string;
}

export function HomeSectionHeading({
  title,
  description,
}: HomeSectionHeadingProps) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <motion.h2
        className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
        initial={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.6 }}
        whileInView={{ opacity: 1, y: 0 }}
      >
        {title}
      </motion.h2>
      <p className="mt-3 text-base leading-7 text-base-content/70 sm:text-lg">
        {description}
      </p>
    </div>
  );
}
