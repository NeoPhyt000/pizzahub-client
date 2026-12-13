import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-16">
      <div className="h-6 checker border-2 border-ink" />

      <div className="flex items-center gap-3">
        <h1 className="section-title">PizzaHub</h1>
        <span className="sticker">Premium</span>
      </div>

      <p className="max-w-prose text-muted-foreground">
        Theme check: butter paper, tomato sauce red, crust orange and a charred ink outline.
      </p>

      <div className="flex flex-wrap gap-3">
        <Button>Explore Pizza Menu</Button>
        <Button variant="secondary">Order now</Button>
        <Button variant="outline">View details</Button>
      </div>

      <div className="ticket max-w-sm p-5">
        <p className="text-sm font-bold">ORDER #0042</p>
        <p className="mt-1 text-sm">1 x Margherita Large</p>
        <div className="perforation my-3" />
        <p className="text-sm">Status: PENDING</p>
      </div>
    </main>
  );
}