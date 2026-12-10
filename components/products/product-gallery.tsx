"use client";

import { useState } from "react";
import { ProductImage } from "@/components/products/product-image";
import type { ProductDetail } from "@/validations/product.schema";

export function ProductGallery({ product }: { product: ProductDetail }) {
  const images = [
    ...(product.bannerImage ? [{ key: product.bannerImage, displayName: product.name }] : []),
    ...product.images,
  ].filter((image, index, all) => all.findIndex((item) => item.key === image.key) === index);
  const [selected, setSelected] = useState(0);
  const image = images[selected] ?? images[0];
  return <div className="space-y-3">
    <ProductImage productId={product.id} imageKey={image?.key ?? null} alt={image?.displayName ?? product.name} className="aspect-square w-full border" />
    {images.length > 1 && <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Product images">
      {images.map((item, index) => <button key={item.key} type="button" onClick={() => setSelected(index)} aria-label={`View ${item.displayName || `image ${index + 1}`}`} aria-pressed={selected === index} className={`shrink-0 rounded-xl border-2 outline-offset-2 focus-visible:outline-primary ${selected === index ? "border-primary" : "border-transparent"}`}>
        <ProductImage productId={product.id} imageKey={item.key} alt={item.displayName} className="size-20 [&_img]:p-2" />
      </button>)}
    </div>}
  </div>;
}
