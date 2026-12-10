"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { useEnquiry } from "./enquiry-provider";
import { MAX_ENQUIRY_PRODUCTS, MAX_ENQUIRY_QUANTITY, type EnquiryProduct } from "@/lib/enquiry-cart";

export function EnquiryCheckoutLink() {
  const { items } = useEnquiry();
  return <Link href="/checkout" className={buttonVariants({ variant: "outline" })}>Enquiry ({items.length})</Link>;
}

export function AddToEnquiry({ product, isActive }: { product: EnquiryProduct; isActive: boolean }) {
  const { items, dispatch } = useEnquiry();
  const quantity = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const full = quantity >= MAX_ENQUIRY_QUANTITY || (!quantity && items.length >= MAX_ENQUIRY_PRODUCTS);
  return <div className="space-y-1">
    <Button type="button" disabled={!isActive || full} onClick={() => dispatch({ type: "add", product })}>
      {!isActive ? "Unavailable for enquiry" : quantity ? "Add another" : "Add to enquiry"}
    </Button>
    <p className="text-xs text-muted-foreground" role="status">{quantity ? `${quantity} added to enquiry` : full ? "Enquiry limit reached (50 products)" : ""}</p>
  </div>;
}
