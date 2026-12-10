import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireProfile } from "@/lib/current-user";
import { EnquiryCheckout } from "@/components/enquiries/enquiry-checkout";

export const metadata: Metadata = { title: "Enquiry checkout | Toshcon" };

async function Checkout() {
  const profile = await requireProfile();
  return <EnquiryCheckout customer={{ name: profile.name, email: profile.email, companyName: profile.organisation?.name ?? null, phone: profile.organisation?.phone ?? null }} />;
}

export default function CheckoutPage() {
  return <main className="mx-auto w-full max-w-4xl space-y-6 p-6 sm:py-12">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Toshcon</p><h1 className="mt-2 text-3xl font-semibold">Enquiry checkout</h1><p className="mt-2 text-sm text-muted-foreground">Review your products and send your requirements to our team.</p></div><Link href="/" className="text-sm font-medium text-primary hover:underline">My account</Link></header>
    <Suspense fallback={<p role="status">Loading checkout…</p>}><Checkout /></Suspense>
  </main>;
}
