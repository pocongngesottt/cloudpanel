import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudPanel — Hosting Management, Simplified",
  description: "Kelola website, domain, database, dan akses hosting melalui satu panel yang terstruktur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
