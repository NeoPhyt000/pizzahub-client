import { Suspense } from "react";
import EditItemView from "@/components/vendor/EditItemView";
import PageLoader from "@/components/shared/PageLoader";

export const metadata = { title: "Edit menu item — PizzaHub" };

async function Content({ params }) {
  const { id } = await params;
  return <EditItemView id={id} />;
}

export default function EditItemPage({ params }) {
  return (
    <Suspense fallback={<PageLoader label="Loading item..." />}>
      <Content params={params} />
    </Suspense>
  );
}