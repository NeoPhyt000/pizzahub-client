import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function SiteLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar reads the URL, which is unknown while /menu/[id] is prerendered */}
      <Suspense fallback={<div className="h-[74px] border-b-2 border-ink bg-background" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}