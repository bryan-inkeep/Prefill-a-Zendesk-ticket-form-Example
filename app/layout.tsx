import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zendesk UI",
  description: "Prefilled Zendesk UI",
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
