"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChefHat, CupSoda, Drumstick, Leaf, Pizza, UtensilsCrossed } from "lucide-react";
import SectionHeader from "@/components/shared/SectionHeader";
import { api } from "@/lib/api";


const TILES = [
  { name: "Classic Pizzas", Icon: Pizza, tone: "bg-[#d6301f] text-[#fff8e6]" },
  { name: "Vegetarian Pizzas", Icon: Leaf, tone: "bg-[#2f6b3f] text-[#fff8e6]" },
  { name: "Meat Lovers", Icon: Drumstick, tone: "bg-[#8e5b2c] text-[#fff8e6]" },
  { name: "Specialty / Gourmet Pizzas", Icon: ChefHat, tone: "bg-[#f2a03d] text-[#2a1812]" },
  { name: "Sides & Appetizers", Icon: UtensilsCrossed, tone: "bg-[#f8db95] text-[#2a1812]" },
  { name: "Beverages & Desserts", Icon: CupSoda, tone: "bg-[#2a1812] text-[#fff8e6]" },
];

export default function Categories() {
  const [counts, setCounts] = useState({});

  
  useEffect(() => {
    api("/api/menu/categories", { auth: false })
      .then((data) => setCounts(Object.fromEntries(data.categories.map((c) => [c.name, c.count]))))
      .catch(() => {});
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <SectionHeader title="Explore by category" description="Jump straight to what you are craving." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
        {TILES.map(({ name, Icon, tone }) => {
          const count = counts[name];
          return (
            <Link
              key={name}
              href={`/menu?category=${encodeURIComponent(name)}`}
              className={`flex min-h-40 flex-col justify-between rounded-2xl border-2 border-ink p-5 shadow-hard transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 ${tone}`}
            >
              <span className="flex size-11 items-center justify-center rounded-full border-2 border-current">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-display text-lg leading-tight sm:text-xl">{name}</span>
                <span className="mt-1 block text-sm font-semibold opacity-80">
                  {count === undefined ? "Browse" : `${count} ${count === 1 ? "item" : "items"}`}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}