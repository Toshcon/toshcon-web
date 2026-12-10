import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EnquiryCheckoutLink } from "@/components/enquiries/enquiry-actions";

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-accent/25">
    <header className="border-b bg-background"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link href="/product" className="text-2xl font-bold tracking-tight text-primary">Toshcon<span className="ml-3 hidden border-l pl-3 text-sm font-normal tracking-normal text-muted-foreground sm:inline">Product catalog</span></Link>
      <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-4"><EnquiryCheckoutLink /><Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-primary">My account <ArrowUpRight className="size-4" aria-hidden="true" /></Link></nav>
    </div></header>
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">{children}</main>
  </div>;
}
