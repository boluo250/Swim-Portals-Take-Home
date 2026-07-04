import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Swim Portals",
  description: "Role-scoped parent and coach portals for arranged swim trials.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
