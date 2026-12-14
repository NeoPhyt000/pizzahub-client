import { Suspense } from "react";
import MenuBrowser from "@/components/menu/MenuBrowser";
import PageLoader from "@/components/shared/PageLoader";

export const metadata = {
  title: "Browse Menu — PizzaHub",
  description: "Search and filter pizzas, sides and drinks from local restaurants.",
};

export default function MenuPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading the menu..." />}>
      <MenuBrowser />
    </Suspense>
  );
}