import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <h1 className="section-title">PizzaHub</h1>
      <p className="max-w-prose text-muted-foreground">Temporary home page. The real one arrives in commit 10.</p>
      <div className="flex flex-wrap gap-3">
        <Button>Explore Pizza Menu</Button>
        <Button variant="outline">View details</Button>
      </div>
    </div>
  );
}