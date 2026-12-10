"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, PackageSearch, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductImage } from "@/components/products/product-image";
import { formatPrice } from "@/lib/products";
import type { Product } from "@/validations/product.schema";
import { AddToEnquiry } from "@/components/enquiries/enquiry-actions";

export function ProductList({ products }: { products: Product[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Map(products.map((product) => [product.productCategoryId, product.categoryName])).entries()];
  const query = search.trim().toLowerCase();
  const visible = products.filter((product) => (!category || product.productCategoryId === category) &&
    [product.name, product.productCode, product.sku, product.categoryName, product.productTypeName, product.productGroup].some((value) => value?.toLowerCase().includes(query)));

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row">
      <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input aria-label="Search products" placeholder="Search by name, code or SKU…" value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 pl-9" /></div>
      <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-lg border bg-background px-3 text-sm focus-visible:outline-primary sm:w-56">
        <option value="">All categories</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    <p className="text-sm text-muted-foreground" role="status">{visible.length} {visible.length === 1 ? "product" : "products"}{visible.length !== products.length ? ` of ${products.length}` : ""}</p>
    <div className="space-y-4">
      {visible.map((product) => <Card key={product.id} className="py-0 shadow-none transition-shadow hover:shadow-sm">
        <CardContent className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-5">
          <Link href={`/product/${encodeURIComponent(product.slug)}`} aria-label={`View ${product.name}`} className="shrink-0 rounded-xl focus-visible:outline-primary"><ProductImage productId={product.id} imageKey={product.bannerImage} alt={product.name} className="h-48 w-full sm:size-36" /></Link>
          <div className="min-w-0 flex-1 space-y-3">
            <p className="text-xs font-medium text-primary">{product.categoryName} <span className="mx-1 text-muted-foreground/50">/</span> {product.productTypeName}</p>
            <h2 className="text-xl font-semibold tracking-tight"><Link href={`/product/${encodeURIComponent(product.slug)}`} className="break-words hover:text-primary">{product.name}</Link></h2>
            {product.descriptionText && <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{product.descriptionText}</p>}
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {product.productCode && <span>Code: {product.productCode}</span>}{product.sku && <span>SKU: {product.sku}</span>}
              <span className={product.isActive && product.stockQuantity > 0 ? "text-emerald-700" : "text-muted-foreground"}>{!product.isActive ? "Inactive" : product.stockQuantity > 0 ? `${product.stockQuantity.toLocaleString("en-IN")} in stock` : "Out of stock"}</span>
            </div>
          </div>
          <div className="flex shrink-0 items-end justify-between gap-4 border-t pt-4 sm:flex-col sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0 sm:text-right">
            <div><p className="text-xs text-muted-foreground">Unit price</p><p className="mt-1 text-xl font-semibold tabular-nums">{formatPrice(product.unitPrice)}</p>{product.gstRate !== null && <p className="mt-1 text-xs text-muted-foreground">GST rate: {Number(product.gstRate)}%</p>}</div>
            <Link href={`/product/${encodeURIComponent(product.slug)}`} className={buttonVariants({ variant: "outline", className: "gap-2" })}>View details <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <AddToEnquiry product={product} isActive={product.isActive} />
          </div>
        </CardContent>
      </Card>)}
    </div>
    {visible.length === 0 && <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-12 text-center"><PackageSearch className="size-10 text-primary/70" aria-hidden="true" /><h2 className="text-lg font-semibold">{products.length ? "No matching products" : "No products yet"}</h2><p className="text-sm text-muted-foreground">{products.length ? "Try another search or category." : "Products will appear here when they are added to the catalog."}</p>{products.length > 0 && <Button variant="outline" onClick={() => { setSearch(""); setCategory(""); }}>Clear filters</Button>}</div>}
  </div>;
}
