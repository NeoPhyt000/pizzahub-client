"use client";

import { motion, useReducedMotion } from "motion/react";
import SectionHeader from "@/components/shared/SectionHeader";

const steps = [
  {
    title: "Find your pizza",
    text: "Search by name, filter by category or location and sort by price until something looks right.",
  },
  {
    title: "Place your order",
    text: "Choose the delivery date, enter your address and leave a note for the kitchen if you like.",
  },
  {
    title: "Follow it to your door",
    text: "The restaurant accepts your order and you follow every status change from your dashboard.",
  },
];


const tilts = [-2.5, 1.5, -1.5];

export default function HowItWorks() {
  const reduce = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <SectionHeader title="How PizzaHub works" description="From craving to doorstep in three steps." />

      <ol className="grid gap-6 md:grid-cols-3">
        {steps.map((step, i) => (
          <motion.li
            key={step.title}
            className="ticket h-full p-6"
            initial={reduce ? false : { opacity: 0, y: 30, rotate: tilts[i] * 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ delay: reduce ? 0 : i * 0.15, type: "spring", stiffness: 90, damping: 14 }}
          >
            <p className="text-sm font-bold">STEP {i + 1} OF {steps.length}</p>
            <div className="perforation my-4" />
            <h3 className="font-display text-2xl">{step.title}</h3>
            <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{step.text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}