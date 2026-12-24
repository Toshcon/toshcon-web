import type { Metadata } from "next";
import Link from "next/link";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { getPageMetadata } from "@/services/server/page-seo";

const fallbackMetadata: Metadata = {
  title: "About us | Toshcon",
  description: "Learn about the Toshcon product and enquiry portal.",
};

export function generateMetadata() {
  return getPageMetadata("/about", fallbackMetadata);
}

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 p-6 sm:py-12">
      <PageJsonLd path="/about" />
      <Link href="/" className="text-sm text-primary hover:underline">Home</Link>
      <h1 className="text-3xl font-semibold">About Toshcon</h1>
      <p className="text-muted-foreground">The Toshcon portal lets customers browse products, view product documents, and submit enquiries.</p>
    </main>
  );
}
