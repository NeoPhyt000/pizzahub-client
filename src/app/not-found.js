import { PizzaSlice } from "@/components/shared/icons";
import LinkButton from "@/components/shared/LinkButton";

export const metadata = { title: "Page not found — PizzaHub" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <PizzaSlice className="size-28 rotate-12" />
      <p className="sticker">Error 404</p>
      <h1 className="section-title">Someone ate this page</h1>
      <p className="max-w-md text-muted-foreground">The link may be wrong, or the page may have moved. The pizzas are still here.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <LinkButton href="/" size="lg">
          Go home
        </LinkButton>
        <LinkButton href="/menu" variant="outline" size="lg">
          Browse the menu
        </LinkButton>
      </div>
    </main>
  );
}
