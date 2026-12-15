import { Suspense } from "react";
import ItemDetails from "@/components/menu/ItemDetails";
import PageLoader from "@/components/shared/PageLoader";

export const metadata = { title: "Item details — PizzaHub" };

async function Content({ params }) {
  const { id } = await params;
  // key: start fresh (photo, loading state) when moving from one item to another
  return <ItemDetails key={id} id={id} />;
}

export default function ItemDetailsPage({ params }) {
  return (
    <Suspense fallback={<PageLoader label="Loading item..." />}>
      <Content params={params} />
    </Suspense>
  );
}
