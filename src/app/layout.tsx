import type { Metadata } from "next";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mostafa Tavassoli — A field notebook for Kafka failures",
    template: "%s — Mostafa Tavassoli",
  },
  description: "Field notes on Kafka failures and what they mean for backend design.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="column">{children}</main>
      </body>
    </html>
  );
}
