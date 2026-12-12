import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Repair Passport — Digital Repair History",
  description:
    "Keep every product's repair history, service bills, and timeline in one place, shared securely via a unique QR code.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans">{children}</body>
    </html>
  );
}
