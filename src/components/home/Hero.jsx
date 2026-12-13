"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import LinkButton from "@/components/shared/LinkButton";
import PizzaIllustration from "@/components/home/PizzaIllustration";

const points = ["Order for any day you choose", "Cancel while your order is pending", "Real menus from local shops"];

export default function Hero() {
  const reduce = useReducedMotion();

  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.12 } } };
  const item = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <section className="relative overflow-hidden border-b-2 border-ink">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
        <motion.div variants={container} initial="hidden" animate="show" className="relative z-10">
          <motion.h1 variants={item} className="font-display text-5xl sm:text-6xl lg:text-7xl">
            Hot &amp; Fresh Pizza Delivered to Your Door
          </motion.h1>
          <motion.p variants={item} className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Browse menus from pizza shops near you, pick the day you want it delivered and follow your order until it arrives.
          </motion.p>
          <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/menu" size="lg">
              Explore Pizza Menu
            </LinkButton>
            <LinkButton href="/signup" size="lg" variant="outline">
              Sell your pizza
            </LinkButton>
          </motion.div>
          <motion.ul variants={item} className="mt-8 space-y-2 text-sm font-semibold">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="size-4 text-basil" /> {p}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <div className="relative mx-auto w-full max-w-md md:max-w-none">
          <div className="absolute inset-6 rounded-full bg-secondary/40" aria-hidden="true" />
          <PizzaIllustration className="relative mx-auto aspect-square w-full max-w-[460px]" />

          <span className="sticker absolute right-2 top-4 text-sm sm:right-8">Fresh from the oven</span>

          <motion.div
            className="ticket absolute -bottom-2 left-0 w-52 -rotate-3 p-4 text-xs sm:left-6 sm:w-56"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
          >
            <p className="font-bold">ORDER #0042</p>
            <p className="mt-1">1 x Margherita (L)</p>
            <div className="perforation my-2" />
            <p className="font-bold text-basil">STATUS: ACCEPTED</p>
          </motion.div>
        </div>
      </div>

      <div className="checker h-4 border-t-2 border-ink" style={{ backgroundSize: "20px 20px", backgroundPosition: "0 0, 10px 10px" }} />
    </section>
  );
}