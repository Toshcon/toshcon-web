"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { productFileUrl } from "@/lib/products";

export function ProductImage({ productId, imageKey, alt, className = "" }: {
  productId: string; imageKey: string | null; alt: string; className?: string;
}) {
  const [failedKey, setFailedKey] = useState<string | null>(null);
  return <div className={`flex items-center justify-center overflow-hidden rounded-xl bg-accent/60 ${className}`}>
    {imageKey && failedKey !== imageKey
      // Native images use the signed-in file redirect without an image optimization cache.
      // eslint-disable-next-line @next/next/no-img-element
      ? <img src={productFileUrl(productId, imageKey)} alt={alt} loading="lazy" className="h-full w-full object-contain p-5" onError={() => setFailedKey(imageKey)} />
      : <div className="flex flex-col items-center gap-3 p-6 text-muted-foreground/60"><Package className="size-10 stroke-1" aria-hidden="true" /><span className="text-xs">Image unavailable</span></div>}
  </div>;
}
