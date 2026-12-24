import type { Metadata } from "next";
import Link from "next/link";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { getPageMetadata } from "@/services/server/page-seo";

const fallbackMetadata: Metadata = {
  title: "Contact us | Toshcon",
  description: "Contact Toshcon about products through the enquiry portal.",
};

export function generateMetadata() {
  return getPageMetadata("/contact", fallbackMetadata);
}

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 p-6 sm:py-12">
      <PageJsonLd path="/contact" />
      <Link href="/" className="text-sm text-primary hover:underline">Home</Link>
      <h1 className="text-3xl font-semibold">Contact Toshcon</h1>
      <p className="text-muted-foreground">For product questions, sign in to submit an enquiry through your account.</p>
      <Link href="/" className="inline-block text-sm font-medium text-primary hover:underline">Go to your account</Link>
    </main>
  );
}
