"use client";

import { motion, useReducedMotion } from "motion/react";

const INK = "#2A1812";

const PEPPERONI = [
  [200, 100], [172, 70], [250, 150], [150, 160], [300, 170],
  [205, 215], [120, 240], [285, 225], [175, 290], [250, 290],
];
const BASIL = [
  [232, 78, 25], [178, 150, 10], [225, 130, 30], [140, 205, -40], [205, 258, -20], [268, 265, 60],
];

// Slice = 45 degrees at the top. "rest" is the other 315 degrees.
const CLIP_REST = "M200 200 L278.5 10.6 A205 205 0 1 1 121.5 10.6 Z";
const CLIP_SLICE = "M200 200 L121.5 10.6 A205 205 0 0 1 278.5 10.6 Z";
const EDGE_REST = "M200 200 L272.7 24.5 A190 190 0 1 1 127.3 24.5 Z";
const EDGE_SLICE = "M200 200 L127.3 24.5 A190 190 0 0 1 272.7 24.5 Z";

export default function PizzaIllustration({ className }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { rotate: -35, scale: 0.8, opacity: 0 }}
      animate={{ rotate: 0, scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 70, damping: 14, mass: 1.1 }}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label="A pizza with one slice pulled out">
        <defs>
          <g id="ph-pie">
            <circle cx="200" cy="200" r="190" fill="#E9A14A" stroke={INK} strokeWidth="6" />
            <circle cx="200" cy="200" r="168" fill="#D6301F" />
            <circle cx="200" cy="200" r="156" fill="#F8D783" />
            {PEPPERONI.map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r="21" fill="#C42A1B" stroke={INK} strokeWidth="3" />
                <circle cx={x - 6} cy={y - 5} r="3" fill="#8E1B12" />
                <circle cx={x + 7} cy={y + 4} r="3" fill="#8E1B12" />
              </g>
            ))}
            {BASIL.map(([x, y, rot]) => (
              <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="12" ry="6" fill="#2F6B3F" stroke={INK} strokeWidth="2" transform={`rotate(${rot} ${x} ${y})`} />
            ))}
          </g>
          <clipPath id="ph-rest">
            <path d={CLIP_REST} />
          </clipPath>
          <clipPath id="ph-slice">
            <path d={CLIP_SLICE} />
          </clipPath>
        </defs>

        <g clipPath="url(#ph-rest)">
          <use href="#ph-pie" />
        </g>
        <path d={EDGE_REST} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />

        <motion.g
          initial={reduce ? false : { y: 0 }}
          animate={{ y: -30 }}
          transition={{ delay: 0.9, type: "spring", stiffness: 120, damping: 12 }}
        >
          <path d={EDGE_SLICE} fill={INK} transform="translate(7 8)" />
          <g clipPath="url(#ph-slice)">
            <use href="#ph-pie" />
          </g>
          <path d={EDGE_SLICE} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        </motion.g>
      </svg>
    </motion.div>
  );
}