import { Bowlby_One, Figtree, Space_Mono } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/shared/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";

const bowlby = Bowlby_One({ subsets: ["latin"], weight: "400", variable: "--font-bowlby" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono" });

export const metadata = {
  title: "PizzaHub — Hot & Fresh Pizza Delivered",
  description: "Discover local pizza shops, browse menus and order your favourite pizza.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${bowlby.variable} ${figtree.variable} ${spaceMono.variable} font-sans antialiased`}>
        <ThemeProvider>
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}