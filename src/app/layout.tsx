import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Studio Alpha — YouTube CMS",
  description: "Internal content management system for YouTube creators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
