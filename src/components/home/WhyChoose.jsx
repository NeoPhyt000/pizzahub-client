"use client";

import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, ClipboardCheck, ShieldCheck, Undo2 } from "lucide-react";
import SectionHeader from "@/components/shared/SectionHeader";

const reasons = [
  {
    Icon: ShieldCheck,
    title: "Every item is reviewed",
    text: "An admin approves each menu item before it appears, so what you see is what the shop really sells.",
  },
  {
    Icon: CalendarDays,
    title: "Order for the day you want",
    text: "Pick a delivery date and address, add a note for the kitchen and you are done.",
  },
  {
    Icon: Undo2,
    title: "Change your mind while it is pending",
    text: "Cancel any order until the restaurant accepts it. No phone calls needed.",
  },
  {
    Icon: ClipboardCheck,
    title: "Always know the status",
    text: "Pending, accepted, rejected or cancelled. Your dashboard shows exactly where each order stands.",
  },
];

export default function WhyChoose() {
  const reduce = useReducedMotion();

  const board = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.12 } } };
  const row = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <SectionHeader
        title="Why choose PizzaHub?"
        description="Built for people who just want a good pizza, and for the shops that make it."
      />

      <motion.ul
        variants={board}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        className="grid overflow-hidden rounded-3xl border-2 border-ink bg-sidebar text-sidebar-foreground shadow-hard md:grid-cols-2"
      >
        {reasons.map(({ Icon, title, text }) => (
          <motion.li
            key={title}
            variants={row}
            className="flex gap-4 border-b-2 border-dashed border-sidebar-foreground/25 p-6 last:border-b-0 sm:p-8 md:border-r-2 md:even:border-r-0 md:[&:nth-last-child(-n+2)]:border-b-0"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground">
              <Icon className="size-6" />
            </span>
            <div>
              <h3 className="text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-sidebar-foreground/80">{text}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}