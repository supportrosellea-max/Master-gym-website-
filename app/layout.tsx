import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitCore Gym | Train Stronger",
  description: "Memberships, classes and personal training at FitCore Gym."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}