import type { Metadata } from "next";
import QuotesPageClient from "@/components/QuotesPageClient";

export const metadata: Metadata = {
  title: "Quotes | ReactNext Tutorial",
  description: "Quotes powered by FastAPI + Next.js",
};

export default function QuotesPage() {
  return <QuotesPageClient />;
}
