import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpareSort — Industrial spare network",
  description:
    "Find a spare part nearby and get your production line moving again.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ "--hero-image": `url('${process.env.NEXT_PUBLIC_BASE_PATH || ""}/bearing-conveyor.png')` } as CSSProperties}>{children}</body>
    </html>
  );
}
