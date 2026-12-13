import "./globals.css";

export const metadata = {
  title: "PizzaHub — Hot & Fresh Pizza Delivered",
  description: "Discover local pizza shops, browse menus and order your favourite pizza.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}