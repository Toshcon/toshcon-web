"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductImage } from "@/components/products/product-image";
import { useEnquiry } from "./enquiry-provider";
import { MAX_ENQUIRY_QUANTITY } from "@/lib/enquiry-cart";
import { enquiryCreatedSchema, enquiryCreateSchema } from "@/validations/enquiry.schema";

export function EnquiryCheckout({ customer }: { customer: { name: string; email: string; companyName: string | null; phone: string | null } }) {
  const { items, dispatch } = useEnquiry();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const submitting = useRef(false);
  const attempt = useRef<{ payload: string; id: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const details = { subject: form.get("subject"), message: form.get("message"), phone: form.get("phone"),
      items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })) };
    const payload = JSON.stringify(details);
    if (attempt.current?.payload !== payload) attempt.current = { payload, id: crypto.randomUUID() };
    const parsed = enquiryCreateSchema.safeParse({ ...details, requestId: attempt.current.id });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your enquiry details."); return; }
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(20000) });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.message === "string" ? data.message : "Unable to submit your enquiry. Please try again.");
      const result = enquiryCreatedSchema.parse(data);
      setSubmittedId(result.data.id);
      dispatch({ type: "submitted", items: parsed.data.items });
      attempt.current = null;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to submit your enquiry. Please try again.");
    } finally { submitting.current = false; setPending(false); }
  }

  if (submittedId) return <Card><CardHeader><CardTitle>Enquiry submitted</CardTitle></CardHeader><CardContent className="space-y-4">
    <p role="status">Thank you. Our team has received your enquiry and will contact you at {customer.email}.</p>
    <p className="break-all text-sm text-muted-foreground">Enquiry ID: {submittedId}</p>
    <Link href="/product" className={buttonVariants()}>Continue browsing</Link>
  </CardContent></Card>;

  if (!items.length) return <Card><CardHeader><CardTitle>Your enquiry is empty</CardTitle></CardHeader><CardContent className="space-y-4">
    <p className="text-muted-foreground">Add products from the catalog to send an enquiry.</p><Link href="/product" className={buttonVariants()}>Browse products</Link>
  </CardContent></Card>;

  return <form onSubmit={submit} className="space-y-6">
    <fieldset disabled={pending} className="min-w-0 space-y-6">
      <Card><CardHeader><CardTitle>Selected products ({items.length})</CardTitle></CardHeader><CardContent className="divide-y">
        {items.map(({ product, quantity }) => <div key={product.id} className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
          <ProductImage productId={product.id} imageKey={product.bannerImage} alt={product.name} className="size-20 shrink-0" />
          <div className="min-w-0 flex-1"><Link href={`/product/${encodeURIComponent(product.slug)}`} className="break-words font-medium hover:text-primary">{product.name}</Link><p className="mt-1 text-xs text-muted-foreground">{product.categoryName} / {product.productTypeName}</p>{product.sku && <p className="mt-1 text-xs text-muted-foreground">SKU: {product.sku}</p>}</div>
          <div className="space-y-1"><label htmlFor={`quantity-${product.id}`} className="text-xs text-muted-foreground">Quantity</label><Input id={`quantity-${product.id}`} aria-label={`Quantity for ${product.name}`} type="number" min={1} max={MAX_ENQUIRY_QUANTITY} step={1} value={quantity} onChange={(event) => dispatch({ type: "quantity", productId: product.id, quantity: Number(event.target.value) })} className="w-24" /></div>
          <Button variant="outline" type="button" aria-label={`Remove ${product.name}`} onClick={() => dispatch({ type: "remove", productId: product.id })}>Remove</Button>
        </div>)}
      </CardContent></Card>
      <Card><CardHeader><CardTitle>Enquiry details</CardTitle></CardHeader><CardContent className="space-y-4">
        <dl className="grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Name</dt><dd>{customer.name}</dd></div><div><dt className="text-muted-foreground">Email</dt><dd className="break-all">{customer.email}</dd></div>{customer.companyName && <div><dt className="text-muted-foreground">Company</dt><dd>{customer.companyName}</dd></div>}</dl>
        <div className="space-y-2"><label htmlFor="phone" className="text-sm font-medium">Phone (optional)</label><Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={customer.phone ?? ""} /></div>
        <div className="space-y-2"><label htmlFor="subject" className="text-sm font-medium">Subject</label><Input id="subject" name="subject" required maxLength={200} placeholder="Product pricing and availability" /></div>
        <div className="space-y-2"><label htmlFor="message" className="text-sm font-medium">Your requirements</label><textarea id="message" name="message" required maxLength={5000} rows={5} placeholder="Tell us about your requirements, application or delivery timeline…" className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus-visible:outline-primary" /></div>
      </CardContent></Card>
      <div className="flex flex-wrap items-center justify-between gap-4"><Link href="/product" className="text-sm font-medium text-primary hover:underline">Add more products</Link><Button type="submit">{pending ? "Submitting…" : "Submit enquiry"}</Button></div>
    </fieldset>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </form>;
}
