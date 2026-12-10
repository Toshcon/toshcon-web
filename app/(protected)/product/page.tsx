import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductList } from "@/components/products/product-list";
import { getProducts } from "@/services/server/products";

export const metadata: Metadata = { title: "Products | Toshcon", description: "Explore Toshcon products, specifications and product documents." };

async function Products() {
  return <ProductList products={await getProducts()} />;
}

export default function ProductsPage() {
  return <div className="space-y-8">
    <div className="max-w-2xl"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Our products</p><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Explore the product catalog</h1><p className="mt-4 text-base leading-7 text-muted-foreground">Find your product and explore its specifications, pricing and technical documents.</p></div>
    <Suspense fallback={<p className="rounded-xl border bg-card p-8 text-sm" role="status">Loading products…</p>}><Products /></Suspense>
  </div>;
}
