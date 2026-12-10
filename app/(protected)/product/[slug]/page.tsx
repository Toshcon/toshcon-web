import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ChevronRight, FileText, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProductGallery } from "@/components/products/product-gallery";
import { AddToEnquiry } from "@/components/enquiries/enquiry-actions";
import { formatPrice, formatProductDate, productFileUrl } from "@/lib/products";
import { getProductBySlug } from "@/services/server/products";
import styles from "./product.module.css";

export const metadata: Metadata = { title: "Product details | Toshcon" };

function Details({ items }: { items: [string, React.ReactNode][] }) {
  return <dl className="divide-y">{items.map(([label, value]) => <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-4 py-3 first:pt-0 last:pb-0"><dt className="text-muted-foreground">{label}</dt><dd className="break-words font-medium">{value === null || value === undefined || value === "" ? <span className="font-normal text-muted-foreground">Not specified</span> : value}</dd></div>)}</dl>;
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProductBySlug((await params).slug);
  return <div className="space-y-8">
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><Link href="/product" className="hover:text-primary">Products</Link><ChevronRight className="size-3.5" aria-hidden="true" /><span>{product.categoryName}</span><ChevronRight className="size-3.5" aria-hidden="true" /><span className="text-foreground" aria-current="page">{product.name}</span></nav>
    <section className="grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
      <ProductGallery key={product.id} product={product} />
      <div className="space-y-6">
        <div><p className="mb-3 text-sm font-medium text-primary">{product.categoryName} / {product.productTypeName}</p><h1 className="break-words text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{product.name}</h1><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className={`rounded-full px-3 py-1 ${product.isActive ? "bg-primary/10 text-primary" : "bg-accent text-muted-foreground"}`}>{product.isActive ? "Active product" : "Inactive product"}</span><span className={`rounded-full px-3 py-1 ${product.stockQuantity > 0 ? "bg-emerald-50 text-emerald-800" : "bg-accent text-muted-foreground"}`}>{product.stockQuantity > 0 ? `${product.stockQuantity.toLocaleString("en-IN")} units in stock` : "Out of stock"}</span></div></div>
        <Card className="bg-primary/5 shadow-none ring-primary/15"><CardContent className="grid gap-5 sm:grid-cols-2"><div><p className="text-sm text-muted-foreground">Unit price</p><p className="mt-2 text-3xl font-semibold tracking-tight">{formatPrice(product.unitPrice)}</p></div><div><p className="text-sm text-muted-foreground">Dealer price</p><p className="mt-2 text-2xl font-semibold tracking-tight">{formatPrice(product.dealerPrice)}</p></div><div className="border-t border-primary/15 pt-3 text-sm sm:col-span-2">GST rate: <span className="font-semibold">{product.gstRate !== null ? `${Number(product.gstRate)}%` : "Not specified"}</span></div></CardContent></Card>
        <Details items={[["Category", product.categoryName], ["Product type", product.productTypeName], ["Product group", product.productGroup], ["Product code", product.productCode], ["SKU", product.sku], ["HSN code", product.hsnCode], ["Zoho ID", product.zId]]} />
        <AddToEnquiry product={product} isActive={product.isActive} />
      </div>
    </section>
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <Card><CardHeader><h2 className="text-lg font-semibold">Product description</h2></CardHeader><CardContent>{product.description ? /<\/?[a-z][^>]*>/i.test(product.description)
          ? <div className={styles.description} dangerouslySetInnerHTML={{ __html: product.description }} />
          : <p className="whitespace-pre-wrap text-sm leading-7">{product.description}</p>
          : <p className="text-muted-foreground">No description has been added.</p>}</CardContent></Card>
        <Card><CardHeader><h2 className="text-lg font-semibold">Technical specifications</h2></CardHeader><CardContent>{product.specification?.length ? <dl className="divide-y">{product.specification.map((spec, index) => <div key={`${spec.key}-${index}`} className="grid gap-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-2 sm:gap-5"><dt className="break-words text-muted-foreground">{spec.key}</dt><dd className="whitespace-pre-wrap break-words font-medium">{spec.value}</dd></div>)}</dl> : <p className="text-muted-foreground">No specifications have been added.</p>}</CardContent></Card>
      </div>
      <aside className="space-y-6">
        <Card><CardHeader><h2 className="text-lg font-semibold">Product documents</h2></CardHeader><CardContent className="space-y-3">{product.documents.length ? product.documents.map((file) => <a key={file.id} href={productFileUrl(product.id, file.key)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"><FileText className="size-5 shrink-0 text-primary" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block break-words font-medium">{file.displayName}</span><span className="mt-1 block text-xs text-muted-foreground">{file.name.split(".").pop()?.toUpperCase()} · Open document</span></span><ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></a>) : <p className="text-muted-foreground">No documents have been added.</p>}</CardContent></Card>
        <Card><CardHeader><h2 className="text-lg font-semibold">Product record</h2></CardHeader><CardContent><Details items={[["Product ID", product.id], ["Slug", product.slug], ["Category ID", product.productCategoryId], ["Type ID", product.productTypeId], ["Added", formatProductDate(product.createdAt)], ["Last updated", formatProductDate(product.updatedAt)]]} /></CardContent></Card>
      </aside>
    </div>
    <Link href="/product" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to all products</Link>
  </div>;
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<p className="rounded-xl border bg-card p-8" role="status">Loading product details…</p>}><ProductContent params={params} /></Suspense>;
}
