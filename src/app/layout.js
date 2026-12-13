import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "PizzaHub — Hot & Fresh Pizza Delivered",
  description: "Discover local pizza shops, browse menus and order your favourite pizza.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster richColors position="top-right"/>
        </body>
    </html>
  );
}