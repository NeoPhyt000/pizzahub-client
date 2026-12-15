"use client";

import { useEffect } from "react";
import ErrorState from "@/components/shared/ErrorState";

export default function ErrorPage({ error }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4">
      <div className="w-full">
        <ErrorState title="Something went wrong" message="This page hit a problem. Loading it again usually fixes it." onRetry={() => window.location.reload()} />
      </div>
    </main>
  );
}
