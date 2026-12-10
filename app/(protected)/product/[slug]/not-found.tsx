import Link from "next/link";

export default function ProductNotFound() {
  return <div className="rounded-xl border bg-card p-10 text-center"><h1 className="text-2xl font-semibold">Product not found</h1><p className="mt-3 text-muted-foreground">This product may have been removed or its link has changed.</p><Link href="/product" className="mt-6 inline-block font-medium text-primary hover:underline">Back to all products</Link></div>;
}
