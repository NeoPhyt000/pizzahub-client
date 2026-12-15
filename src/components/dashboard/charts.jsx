"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export const STATUS_COLORS = {
  pending: "#F2A03D",
  accepted: "#2F6B3F",
  approved: "#2F6B3F",
  rejected: "#D6301F",
  cancelled: "#8A7766",
  inactive: "#8A7766",
};

const INK = "var(--ink)";
const tooltipStyle = {
  background: "var(--card)",
  border: "2px solid var(--ink)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 13,
};
const dayLabel = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

export function ChartCard({ title, description, loading, children }) {
  return (
    <section className="rounded-2xl border-2 border-ink bg-card p-5 shadow-hard-sm">
      <h2 className="text-lg">{title}</h2>
      {description && <p className="mb-4 text-sm text-muted-foreground">{description}</p>}
      {loading ? <Skeleton className="h-64 w-full" /> : children}
    </section>
  );
}

export function OrdersBarChart({ data = [], name = "Orders" }) {
  const rows = data.map((d) => ({ ...d, label: dayLabel(d.date) }));
  return (
    <div className="h-64 text-muted-foreground">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "currentColor", fontSize: 12 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "currentColor", fontSize: 12 }} />
          <Tooltip cursor={{ fill: "var(--accent)" }} contentStyle={tooltipStyle} />
          <Bar dataKey="count" name={name} fill="#D6301F" stroke={INK} strokeWidth={2} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// data: [{ month: "2026-12", total: 9.99 }]. Months without payments are filled with zero.
export function RevenueBarChart({ data = [] }) {
  const totals = new Map(data.map((d) => [d.month, d.total]));
  const now = new Date();
  const rows = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    return { label: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }), total: totals.get(d.toISOString().slice(0, 7)) || 0 };
  });
  return (
    <div className="h-64 text-muted-foreground">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "currentColor", fontSize: 12 }} />
          <YAxis tickFormatter={(v) => `$${v}`} tickLine={false} axisLine={false} tick={{ fill: "currentColor", fontSize: 12 }} />
          <Tooltip cursor={{ fill: "var(--accent)" }} contentStyle={tooltipStyle} formatter={(v) => `$${Number(v).toFixed(2)}`} />
          <Bar dataKey="total" name="Revenue" fill="#2F6B3F" stroke={INK} strokeWidth={2} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonut({ counts = {}, emptyText = "Nothing here yet" }) {
  const entries = Object.entries(counts);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  const rows = entries.filter(([, n]) => n > 0).map(([status, value]) => ({ status, value }));

  if (total === 0) {
    return <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">{emptyText}</div>;
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col 2xl:flex-row">
      <div className="h-56 w-56 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="status" innerRadius={55} outerRadius={90} paddingAngle={3} stroke={INK} strokeWidth={2}>
              {rows.map((r) => (
                <Cell key={r.status} fill={STATUS_COLORS[r.status] ?? "#8A7766"} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {entries.map(([status, n]) => (
          <li key={status} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 capitalize">
              <span className="size-3 rounded-full border-2 border-ink" style={{ background: STATUS_COLORS[status] ?? "#8A7766" }} />
              {status}
            </span>
            <span className="font-bold">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}