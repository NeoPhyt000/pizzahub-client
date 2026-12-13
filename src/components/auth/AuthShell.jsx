import Logo from "@/components/shared/Logo";
import { PizzaSlice } from "@/components/shared/icons";

// Two column layout: red poster on the left, form on the right
export default function AuthShell({ title, subtitle, poster, children }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-0 px-4 py-10 sm:px-6 md:grid-cols-2 md:py-16">
      <aside className="relative hidden flex-col justify-between overflow-hidden rounded-l-2xl border-2 border-r-0 border-ink bg-primary p-10 text-primary-foreground md:flex">
        <div>
          <h2 className="font-display text-4xl leading-tight">{poster.headline}</h2>
          <ul className="mt-8 space-y-4 text-base">
            {poster.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-secondary" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
        <PizzaSlice className="pointer-events-none absolute -bottom-6 -right-6 size-56 rotate-12 opacity-90" />
        <div
          className="checker absolute inset-x-0 bottom-0 h-3"
          style={{ backgroundSize: "24px 24px", backgroundPosition: "0 0, 12px 12px" }}
        />
      </aside>

      <section className="rounded-2xl border-2 border-ink bg-card p-6 shadow-hard sm:p-10 md:rounded-l-none">
        <div className="mb-6 md:hidden">
          <Logo />
        </div>
        <h1 className="section-title !text-3xl sm:!text-4xl">{title}</h1>
        <p className="mt-2 text-muted-foreground">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  );
}